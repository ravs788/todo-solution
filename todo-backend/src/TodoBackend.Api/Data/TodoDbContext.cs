using Microsoft.EntityFrameworkCore;
using TodoBackend.Api.Data.Entities;

namespace TodoBackend.Api.Data;

public sealed class TodoDbContext(DbContextOptions<TodoDbContext> options) : DbContext(options)
{
    public DbSet<AppUser> Users => Set<AppUser>();
    public DbSet<TodoItem> Todos => Set<TodoItem>();
    public DbSet<TodoTemplate> TodoTemplates => Set<TodoTemplate>();
    public DbSet<TodoRestore> TodoRestores => Set<TodoRestore>();
    public DbSet<Tag> Tags => Set<Tag>();
    public DbSet<PushSubscription> PushSubscriptions => Set<PushSubscription>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        var user = modelBuilder.Entity<AppUser>();
        user.ToTable("app_user");
        user.HasKey(entity => entity.Id);
        user.Property(entity => entity.Id).HasColumnName("id").ValueGeneratedOnAdd();
        user.Property(entity => entity.Username).HasColumnName("username");
        user.HasIndex(entity => entity.Username).IsUnique();
        user.Property(entity => entity.Password).HasColumnName("password");
        user.Property(entity => entity.Status).HasColumnName("status");
        user.Property(entity => entity.Role).HasColumnName("role");

        var todo = modelBuilder.Entity<TodoItem>();
        todo.ToTable("todo");
        todo.HasKey(entity => entity.Id);
        todo.Property(entity => entity.Id).HasColumnName("id").ValueGeneratedOnAdd();
        todo.Property(entity => entity.Title).HasColumnName("title").IsRequired();
        todo.Property(entity => entity.Completed).HasColumnName("completed").IsRequired();
        todo.Property(entity => entity.Username).HasColumnName("username").IsRequired();
        todo.Property(entity => entity.StartDate).HasColumnName("start_date");
        todo.Property(entity => entity.ActivityType).HasColumnName("activity_type");
        todo.Property(entity => entity.EndDate).HasColumnName("end_date");
        todo.Property(entity => entity.ReminderAt).HasColumnName("reminder_at");
        todo.Property(entity => entity.SortIndex).HasColumnName("sort_index");
        todo.Property(entity => entity.ReminderAttempts).HasColumnName("reminder_attempts");
        todo.Property(entity => entity.NextReminderAttemptAt).HasColumnName("next_reminder_attempt_at");
        todo.Property(entity => entity.ReminderVersion).HasColumnName("reminder_version");
        todo.Property(entity => entity.Priority).HasColumnName("priority")
            .HasConversion(
                value => value!.Value.ToString().ToUpperInvariant(),
                value => Enum.Parse<Priority>(value, true));
        todo.Property(entity => entity.ReminderStatus).HasColumnName("reminder_status")
            .HasConversion(
                value => value!.Value.ToString().ToUpperInvariant(),
                value => Enum.Parse<ReminderStatus>(value, true));

        var template = modelBuilder.Entity<TodoTemplate>();
        template.ToTable("todo_template");
        template.Property(entity => entity.Id).HasColumnName("id");
        template.Property(entity => entity.OwnerId).HasColumnName("owner_id");
        template.Property(entity => entity.Name).HasColumnName("name");
        template.Property(entity => entity.Title).HasColumnName("title");
        template.Property(entity => entity.ActivityType).HasColumnName("activity_type");
        template.Property(entity => entity.Priority).HasColumnName("priority");
        template.Property(entity => entity.TagsJson).HasColumnName("tags_json");
        template.HasOne<AppUser>().WithMany().HasForeignKey(entity => entity.OwnerId);

        var restore = modelBuilder.Entity<TodoRestore>();
        restore.ToTable("todo_restore");
        // Keep the receipt after the recreated task is deleted, so old requests cannot recreate it.
        restore.HasKey(entity => new { entity.Username, entity.OperationId });

        var tag = modelBuilder.Entity<Tag>();
        tag.ToTable("tag");
        tag.HasKey(entity => entity.Id);
        tag.Property(entity => entity.Id).HasColumnName("id").ValueGeneratedOnAdd();
        tag.Property(entity => entity.Name).HasColumnName("name").IsRequired();
        tag.HasIndex(entity => entity.Name).IsUnique();

        todo.HasMany(entity => entity.Tags).WithMany(entity => entity.Todos)
            .UsingEntity<Dictionary<string, object>>(
                "todo_tags",
                join => join.HasOne<Tag>().WithMany().HasForeignKey("tag_id"),
                join => join.HasOne<TodoItem>().WithMany().HasForeignKey("todo_id"),
                join =>
                {
                    join.ToTable("todo_tags");
                    join.HasKey("todo_id", "tag_id");
                });

        var subscription = modelBuilder.Entity<PushSubscription>();
        subscription.ToTable("push_subscription");
        subscription.HasKey(entity => entity.Id);
        subscription.Property(entity => entity.Id).HasColumnName("id").ValueGeneratedOnAdd();
        subscription.Property(entity => entity.UserId).HasColumnName("user_id");
        subscription.HasIndex(entity => entity.Endpoint).IsUnique();
        subscription.Property(entity => entity.Endpoint).HasColumnName("endpoint");
        subscription.Property(entity => entity.P256dhKey).HasColumnName("p256dh_key");
        subscription.Property(entity => entity.AuthKey).HasColumnName("auth_key");
        subscription.HasOne(entity => entity.User).WithMany()
            .HasForeignKey(entity => entity.UserId).OnDelete(DeleteBehavior.Restrict);
    }
}
