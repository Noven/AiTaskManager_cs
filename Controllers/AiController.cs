using Microsoft.AspNetCore.Mvc;
using AiTaskManager.Services;

namespace AiTaskManager.Controllers;

[ApiController]
[Route("ai")]
public class AiController : ControllerBase
{
    private readonly AiService _aiService;

    public AiController(AiService aiService)
    {
        _aiService = aiService;
    }

    [HttpPost("generate")]
    public async Task<IActionResult> Generate([FromBody] AiService.AiRequest request)
    {
        var text = await _aiService.GenerateDescription(request);
        return Ok(new { description = text });
    }
}