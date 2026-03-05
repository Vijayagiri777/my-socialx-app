using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using SocialX.Data;
using SocialX.Models;

namespace SocialX.Controllers;

[ApiController, Route("api/posts"), Authorize]
public class PostsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IWebHostEnvironment _env;
    public PostsController(AppDbContext db, IWebHostEnvironment env) { _db = db; _env = env; }
    private int Uid => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<IActionResult> Feed([FromQuery] int page = 1, [FromQuery] int size = 10)
    {
        var total = await _db.Posts.CountAsync(p => !p.IsDeleted);
        var posts = await _db.Posts.Where(p => !p.IsDeleted)
            .OrderByDescending(p => p.CreatedAt).Skip((page-1)*size).Take(size)
            .Include(p => p.Author).Include(p => p.Likes)
            .Include(p => p.Comments.Where(c => !c.IsDeleted)).Include(p => p.Views)
            .ToListAsync();
        return Ok(new { posts = posts.Select(Map), total, page, size });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetPost(int id)
    {
        var p = await _db.Posts.Where(x => x.Id == id && !x.IsDeleted)
            .Include(x => x.Author).Include(x => x.Likes).Include(x => x.Views)
            .Include(x => x.Comments.Where(c => !c.IsDeleted)).ThenInclude(c => c.User)
            .Include(x => x.Comments.Where(c => !c.IsDeleted)).ThenInclude(c => c.Replies.Where(r => !r.IsDeleted)).ThenInclude(r => r.User)
            .FirstOrDefaultAsync();
        if (p == null) return NotFound();
        if (!await _db.PostViews.AnyAsync(v => v.PostId == id && v.UserId == Uid))
        { _db.PostViews.Add(new PostView { PostId=id, UserId=Uid }); await _db.SaveChangesAsync(); }
        return Ok(MapDetail(p));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromForm] string? content, [FromForm] IFormFile? media)
    {
        string? mp = null, mt = null;
        if (media != null) {
            var ext = Path.GetExtension(media.FileName).ToLower();
            mt = new[]{".jpg",".jpeg",".png",".gif",".webp"}.Contains(ext) ? "image"
               : new[]{".mp4",".webm",".mov"}.Contains(ext) ? "video" : null;
            if (mt != null) {
                var dir = Path.Combine(_env.WebRootPath, "uploads");
                Directory.CreateDirectory(dir);
                var fn = $"{Guid.NewGuid()}{ext}";
                await using var s = System.IO.File.Create(Path.Combine(dir, fn));
                await media.CopyToAsync(s);
                mp = $"/uploads/{fn}";
            }
        }
        var post = new Post { AuthorId=Uid, Content=content??"", MediaPath=mp, MediaType=mt };
        _db.Posts.Add(post); await _db.SaveChangesAsync();
        await _db.Entry(post).Reference(p => p.Author).LoadAsync();
        post.Likes=new List<Like>(); post.Comments=new List<Comment>(); post.Views=new List<PostView>();
        return Ok(Map(post));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateDto dto)
    {
        var p = await _db.Posts.FindAsync(id);
        if (p == null || p.AuthorId != Uid) return Forbid();
        p.Content = dto.Content; await _db.SaveChangesAsync();
        return Ok(new { message = "Updated." });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var p = await _db.Posts.FindAsync(id);
        if (p == null || p.AuthorId != Uid) return Forbid();
        p.IsDeleted = true; await _db.SaveChangesAsync();
        return Ok(new { message = "Deleted." });
    }

    [HttpPost("{id}/like")]
    public async Task<IActionResult> Like(int id)
    {
        var ex = await _db.Likes.FirstOrDefaultAsync(l => l.PostId==id && l.UserId==Uid);
        if (ex != null) _db.Likes.Remove(ex);
        else _db.Likes.Add(new Like { PostId=id, UserId=Uid });
        await _db.SaveChangesAsync();
        return Ok(new { liked = ex == null, count = await _db.Likes.CountAsync(l => l.PostId == id) });
    }

    [HttpGet("{id}/comments")]
    public async Task<IActionResult> GetComments(int id)
    {
        var list = await _db.Comments.Where(c => c.PostId==id && c.ParentCommentId==null && !c.IsDeleted)
            .OrderBy(c => c.CreatedAt).Include(c => c.User)
            .Include(c => c.Replies.Where(r => !r.IsDeleted)).ThenInclude(r => r.User)
            .ToListAsync();
        return Ok(list.Select(MapComment));
    }

    [HttpPost("{id}/comments")]
    public async Task<IActionResult> AddComment(int id, [FromBody] CommentDto dto)
    {
        var c = new Comment { PostId=id, UserId=Uid, Content=dto.Content, ParentCommentId=dto.ParentCommentId };
        _db.Comments.Add(c); await _db.SaveChangesAsync();
        await _db.Entry(c).Reference(x => x.User).LoadAsync();
        c.Replies = new List<Comment>();
        return Ok(MapComment(c));
    }

    [HttpDelete("{pid}/comments/{cid}")]
    public async Task<IActionResult> DelComment(int pid, int cid)
    {
        var c = await _db.Comments.FindAsync(cid);
        if (c == null || c.UserId != Uid) return Forbid();
        c.IsDeleted = true;
        (await _db.Comments.Where(r => r.ParentCommentId==cid).ToListAsync()).ForEach(r => r.IsDeleted=true);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Deleted." });
    }

    private object Map(Post p) => new {
        p.Id, p.Content, p.MediaPath, p.MediaType, createdAt=p.CreatedAt.ToString("o"),
        author = new { p.Author.Id, p.Author.FullName, p.Author.Username, p.Author.AvatarPath },
        likeCount=p.Likes.Count, commentCount=p.Comments.Count(c=>!c.IsDeleted),
        viewCount=p.Views.Count, isLiked=p.Likes.Any(l=>l.UserId==Uid), isOwner=p.AuthorId==Uid
    };
    private object MapDetail(Post p) => new {
        p.Id, p.Content, p.MediaPath, p.MediaType, createdAt=p.CreatedAt.ToString("o"),
        author = new { p.Author.Id, p.Author.FullName, p.Author.Username, p.Author.AvatarPath },
        likeCount=p.Likes.Count, viewCount=p.Views.Count,
        isLiked=p.Likes.Any(l=>l.UserId==Uid), isOwner=p.AuthorId==Uid,
        comments=p.Comments.Where(c=>c.ParentCommentId==null&&!c.IsDeleted).OrderBy(c=>c.CreatedAt).Select(MapComment)
    };
    private static object MapComment(Comment c) => new {
        c.Id, c.Content, c.PostId, c.ParentCommentId, createdAt=c.CreatedAt.ToString("o"),
        user = new { c.User.Id, c.User.FullName, c.User.Username, c.User.AvatarPath },
        replies = c.Replies?.Where(r=>!r.IsDeleted).OrderBy(r=>r.CreatedAt).Select(r => new {
            r.Id, r.Content, r.PostId, r.ParentCommentId, createdAt=r.CreatedAt.ToString("o"),
            user = new { r.User.Id, r.User.FullName, r.User.Username, r.User.AvatarPath },
            replies = Array.Empty<object>()
        }) ?? (IEnumerable<object>)Array.Empty<object>()
    };
}

public record UpdateDto(string Content);
public record CommentDto(string Content, int? ParentCommentId);
