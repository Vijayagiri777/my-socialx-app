using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using SocialX.Data;
using SocialX.Models;

namespace SocialX.Controllers;

[ApiController, Route("api/users"), Authorize]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;
    public UsersController(AppDbContext db, IWebHostEnvironment env) { _db = db; _env = env; }
    private int Uid => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var u = await _db.Users.FindAsync(Uid);
        if (u == null) return NotFound();
        var ids = await _db.Posts.Where(p=>p.AuthorId==Uid&&!p.IsDeleted).Select(p=>p.Id).ToListAsync();
        return Ok(new {
            u.Id, u.FullName, u.Username, u.Email, u.Bio, u.AvatarPath,
            postCount    = ids.Count,
            likeCount    = await _db.Likes.CountAsync(l=>ids.Contains(l.PostId)),
            viewCount    = await _db.PostViews.CountAsync(v=>ids.Contains(v.PostId)),
            commentCount = await _db.Comments.CountAsync(c=>ids.Contains(c.PostId)&&!c.IsDeleted)
        });
    }

    [HttpPut("me")]
    public async Task<IActionResult> UpdateMe([FromBody] UpdateProfileDto dto)
    {
        var u = await _db.Users.FindAsync(Uid);
        if (u == null) return NotFound();
        u.FullName = dto.FullName; u.Bio = dto.Bio;
        await _db.SaveChangesAsync();
        return Ok(new { u.Id, u.FullName, u.Username, u.Email, u.Bio, u.AvatarPath });
    }

    [HttpPost("me/avatar")]
    public async Task<IActionResult> Avatar(IFormFile file)
    {
        var u = await _db.Users.FindAsync(Uid);
        if (u == null) return NotFound();
        var dir = Path.Combine(_env.WebRootPath, "uploads");
        Directory.CreateDirectory(dir);
        var fn = $"av_{Uid}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
        await using var s = System.IO.File.Create(Path.Combine(dir, fn));
        await file.CopyToAsync(s);
        u.AvatarPath = $"/uploads/{fn}";
        await _db.SaveChangesAsync();
        return Ok(new { avatarPath = u.AvatarPath });
    }

    [HttpGet("me/posts")]
    public async Task<IActionResult> MyPosts()
    {
        var posts = await _db.Posts.Where(p=>p.AuthorId==Uid&&!p.IsDeleted)
            .OrderByDescending(p=>p.CreatedAt)
            .Include(p=>p.Author).Include(p=>p.Likes)
            .Include(p=>p.Comments.Where(c=>!c.IsDeleted)).Include(p=>p.Views)
            .ToListAsync();
        return Ok(posts.Select(p => new {
            p.Id, p.Content, p.MediaPath, p.MediaType, createdAt=p.CreatedAt.ToString("o"),
            author = new { p.Author.Id, p.Author.FullName, p.Author.Username, p.Author.AvatarPath },
            likeCount=p.Likes.Count, commentCount=p.Comments.Count(c=>!c.IsDeleted),
            viewCount=p.Views.Count, isLiked=p.Likes.Any(l=>l.UserId==Uid), isOwner=true
        }));
    }

    [HttpGet("all")]
    public async Task<IActionResult> All() =>
        Ok(await _db.Users.Select(u=>new{u.Id,u.FullName,u.Username,u.AvatarPath}).ToListAsync());
}

public record UpdateProfileDto(string FullName, string? Bio);
