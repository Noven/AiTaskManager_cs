using AiTaskManager.Services;
using AiTaskManager.Models;
using Microsoft.AspNetCore.Mvc;

namespace AiTaskManager.Controllers;

[ApiController]
[Route("tasks")]
public class TaskController : ControllerBase
{
    private readonly TaskService _taskService;

    public TaskController(TaskService taskService)
    {
        _taskService = taskService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var tasks = await _taskService.GetAll();
        return Ok(tasks);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var task = await _taskService.GetById(id);
        return Ok(task);
    }

    [HttpPost]
    public async Task<IActionResult> Create(TaskItem task)
    {
        var created = await _taskService.Create(task);
        return Created($"/tasks/{created.Id}", created);
    }
    
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var success = await _taskService.Delete(id);
        if (!success) return NotFound();

        return Ok();
    }

    [HttpGet("deleted")]
    public async Task<IActionResult> GetDeleted()
    {
        var deleted = await _taskService.GetDeleted();
        return Ok(deleted);
    }
    
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, TaskItem task)
    {
        var updated = await _taskService.Update(id, task);
        if (updated == null) return NotFound();

        return Ok(updated);
    }

    [HttpPost("{id}/restore")]
    public async Task<IActionResult> Restore(int id)
    {
        var success = await _taskService.Restore(id);
        if (!success) return NotFound();
        
        return Ok();
    }

    [HttpDelete("{id}/deleted")]
    public async Task<IActionResult> Remove(int id)
    {
        var success = await _taskService.Remove(id);
        if (!success) return NotFound();
        
        return Ok();
    }
}