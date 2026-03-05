using Microsoft.EntityFrameworkCore;
using SocialX.Models;

namespace SocialX.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Post> Posts => Set<Post>();
    public DbSet<Like> Likes => Set<Like>();
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<PostView> PostViews => Set<PostView>();

    protected override void OnModelCreating(ModelBuilder mb)
    {
        mb.Entity<Like>().HasIndex(l => new { l.PostId, l.UserId }).IsUnique();
        mb.Entity<PostView>().HasIndex(v => new { v.PostId, v.UserId }).IsUnique();
        mb.Entity<User>().HasIndex(u => u.Email).IsUnique();
        mb.Entity<User>().HasIndex(u => u.Username).IsUnique();

        mb.Entity<User>().HasData(
            new User { Id=1, FullName="Alice Smith",    Username="alice", Email="alice@demo.com",
                PasswordHash=BCrypt.Net.BCrypt.HashPassword("password123"),
                Bio="Product designer & coffee enthusiast", CreatedAt=new DateTime(2024,1,1,0,0,0,DateTimeKind.Utc) },
            new User { Id=2, FullName="Bob Johnson",    Username="bob",   Email="bob@demo.com",
                PasswordHash=BCrypt.Net.BCrypt.HashPassword("password123"),
                Bio="Software engineer. I build things.", CreatedAt=new DateTime(2024,1,2,0,0,0,DateTimeKind.Utc) },
            new User { Id=3, FullName="Carol Williams", Username="carol", Email="carol@demo.com",
                PasswordHash=BCrypt.Net.BCrypt.HashPassword("password123"),
                Bio="Photographer & world traveler", CreatedAt=new DateTime(2024,1,3,0,0,0,DateTimeKind.Utc) }
        );
        mb.Entity<Post>().HasData(
            new Post { Id=1, AuthorId=1, Content="Hello World! Just joined SocialX, loving it already!", CreatedAt=new DateTime(2024,1,10,0,0,0,DateTimeKind.Utc) },
            new Post { Id=2, AuthorId=2, Content="Just shipped a massive feature at work! Months of late nights paying off.", CreatedAt=new DateTime(2024,1,11,0,0,0,DateTimeKind.Utc) },
            new Post { Id=3, AuthorId=3, Content="Captured an incredible sunset last night. Nature never stops being beautiful.", CreatedAt=new DateTime(2024,1,12,0,0,0,DateTimeKind.Utc) },
            new Post { Id=4, AuthorId=1, Content="Pro tip: short walks throughout the day massively boost productivity!", CreatedAt=new DateTime(2024,1,13,0,0,0,DateTimeKind.Utc) },
            new Post { Id=5, AuthorId=2, Content="Hot take: dark mode is not just a preference, it is a lifestyle.", CreatedAt=new DateTime(2024,1,14,0,0,0,DateTimeKind.Utc) }
        );
        mb.Entity<Like>().HasData(
            new Like { Id=1, PostId=1, UserId=2, LikedAt=new DateTime(2024,1,10,1,0,0,DateTimeKind.Utc) },
            new Like { Id=2, PostId=1, UserId=3, LikedAt=new DateTime(2024,1,10,2,0,0,DateTimeKind.Utc) },
            new Like { Id=3, PostId=2, UserId=1, LikedAt=new DateTime(2024,1,11,1,0,0,DateTimeKind.Utc) },
            new Like { Id=4, PostId=3, UserId=1, LikedAt=new DateTime(2024,1,12,1,0,0,DateTimeKind.Utc) },
            new Like { Id=5, PostId=5, UserId=1, LikedAt=new DateTime(2024,1,14,1,0,0,DateTimeKind.Utc) }
        );
        mb.Entity<Comment>().HasData(
            new Comment { Id=1, PostId=1, UserId=2, Content="Welcome to SocialX!", CreatedAt=new DateTime(2024,1,10,1,0,0,DateTimeKind.Utc) },
            new Comment { Id=2, PostId=1, UserId=3, Content="So glad you joined!", CreatedAt=new DateTime(2024,1,10,2,0,0,DateTimeKind.Utc) },
            new Comment { Id=3, PostId=2, UserId=1, Content="Congrats!! That must feel amazing!", CreatedAt=new DateTime(2024,1,11,1,0,0,DateTimeKind.Utc) },
            new Comment { Id=4, PostId=3, UserId=1, Content="Absolutely stunning! Where was this?", CreatedAt=new DateTime(2024,1,12,1,0,0,DateTimeKind.Utc) },
            new Comment { Id=5, PostId=3, UserId=2, Content="Wow what a shot!", CreatedAt=new DateTime(2024,1,12,2,0,0,DateTimeKind.Utc) }
        );
    }
}
