using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using SocialX.Data;
using SocialX.Models;

namespace SocialX.Controllers;

[ApiController, Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _cfg;
    public AuthController(AppDbContext db, IConfiguration cfg) { _db = db; _cfg = cfg; }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var u = await _db.Users.FirstOrDefaultAsync(x => x.Email == dto.Email.ToLower());
        if (u == null || !BCrypt.Net.BCrypt.Verify(dto.Password, u.PasswordHash))
            return Unauthorized(new { message = "Invalid email or password." });
        return Ok(new { token = Token(u), user = Safe(u) });
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        if (dto.Password.Length < 6) return BadRequest(new { message = "Password min 6 characters." });
        if (await _db.Users.AnyAsync(x => x.Email == dto.Email.ToLower()))
            return BadRequest(new { message = "Email already registered." });
        if (await _db.Users.AnyAsync(x => x.Username == dto.Username.ToLower()))
            return BadRequest(new { message = "Username already taken." });
        var u = new User { FullName=dto.FullName, Username=dto.Username.ToLower(),
            Email=dto.Email.ToLower(), PasswordHash=BCrypt.Net.BCrypt.HashPassword(dto.Password) };
        _db.Users.Add(u); await _db.SaveChangesAsync();
        return Ok(new { token = Token(u), user = Safe(u) });
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> Forgot([FromBody] ForgotDto dto)
    {
        var u = await _db.Users.FirstOrDefaultAsync(x => x.Email == dto.Email.ToLower());
        if (u == null) return BadRequest(new { message = "No account found." });
        u.ResetToken = Guid.NewGuid().ToString("N")[..8].ToUpper();
        u.ResetTokenExpiry = DateTime.UtcNow.AddHours(1);
        await _db.SaveChangesAsync();
        return Ok(new { token = u.ResetToken }); // In prod: send by email
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> Reset([FromBody] ResetDto dto)
    {
        if (dto.NewPassword.Length < 6) return BadRequest(new { message = "Password min 6 characters." });
        var u = await _db.Users.FirstOrDefaultAsync(x =>
            x.Email == dto.Email.ToLower() && x.ResetToken == dto.Token && x.ResetTokenExpiry > DateTime.UtcNow);
        if (u == null) return BadRequest(new { message = "Invalid or expired token." });
        u.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        u.ResetToken = null; u.ResetTokenExpiry = null;
        await _db.SaveChangesAsync();
        return Ok(new { message = "Password reset successfully." });
    }

    private string Token(User u)
    {
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_cfg["Jwt:Key"]!));
        var tok = new JwtSecurityToken(
            claims: new[] {
                new Claim(ClaimTypes.NameIdentifier, u.Id.ToString()),
                new Claim(ClaimTypes.Name, u.Username),
                new Claim(ClaimTypes.Email, u.Email)
            },
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));
        return new JwtSecurityTokenHandler().WriteToken(tok);
    }
    private static object Safe(User u) => new { u.Id, u.FullName, u.Username, u.Email, u.Bio, u.AvatarPath };
}

public record LoginDto(string Email, string Password);
public record RegisterDto(string FullName, string Username, string Email, string Password);
public record ForgotDto(string Email);
public record ResetDto(string Email, string Token, string NewPassword);
