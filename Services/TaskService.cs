using Microsoft.EntityFrameworkCore;
using AiTaskManager.Data;
using AiTaskManager.Models;


namespace AiTaskManager.Services;

public class TaskService
{
    private readonly AppDbContext _db;

    public TaskService(AppDbContext db)
    { 
        _db = db;
    }

    public async Task<List<TaskItem>> GetAll()
    {
        return await _db.Tasks
            .Where(t => !t.IsDeleted)
            .ToListAsync();
    }
    
    public async Task<TaskItem?> GetById(int id)
    {
        return await _db.Tasks.FindAsync(id);
    }
    
    public async Task<TaskItem> Create(TaskItem task)
    {
        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();

        return task;
    }

    public async Task<bool> Delete(int id)
    {
        var task = await _db.Tasks.FindAsync(id);
        if (task == null) return false;
        
        task.IsDeleted = true;
        await _db.SaveChangesAsync();

        return true;
    }
    
    public async Task<List<TaskItem>> GetDeleted()
    {
        return await _db.Tasks
            .Where(t => t.IsDeleted)
            .ToListAsync();
    }

    public async Task<TaskItem?> Update(int id, TaskItem updatedTask)
    {
        var task = await _db.Tasks.FindAsync(id);
        if (task == null) return null;
        
        task.Title = updatedTask.Title;
        task.Description = updatedTask.Description;
        task.IsCompleted = updatedTask.IsCompleted;
        
        await _db.SaveChangesAsync();
        
        return task;
    }

    public async Task<bool> Restore(int id)
    {
        var task = await _db.Tasks.FindAsync(id);
        if (task == null) return false;
        
        task.IsDeleted = false;
        await _db.SaveChangesAsync();
        
        return true;
    }

    public async Task<bool> Remove(int id)
    {
        var task = await _db.Tasks.FindAsync(id);
        if (task == null) return false;
        
        _db.Tasks.Remove(task);
        await _db.SaveChangesAsync();

        return true;
    }
    
    
    
}