using Microsoft.EntityFrameworkCore;
using AiTaskManager.Models;

namespace AiTaskManager.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
    public DbSet<TaskItem> Tasks { get; set; }
    
}