using System.Text.Json;


namespace AiTaskManager.Services;

public class AiService
{
    private readonly HttpClient _http;
    private readonly IConfiguration _config;

    public AiService(IHttpClientFactory factory, IConfiguration config)
    {
        _http = factory.CreateClient();
        _config = config;
    }

    public class AiRequest
    {
        public string Title { get; set; }
        public string? CustomPrompt { get; set; }
    }
        
    public async Task<string> GenerateDescription(AiRequest request)
    {
        string apiKey = _config["GeminiApiKey"];
        string url = $"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={apiKey}";

        string prompt;
            
        if (!string.IsNullOrWhiteSpace(request.CustomPrompt))
            prompt = request.CustomPrompt;
        else
            prompt = $"Я створюю завдання з назвою: {request.Title}. Напиши для нього короткий опис у вигляді списку з логічних підзадач або кроків для виконання." +
                     $" Без вступів тільки список. Можеш додати на кожний крок з чого почати і як діяти, підпунктами без опису, лаконічно, без генерації картинок. " +
                     $"Можеш вставляти смайлики. Менше використовуй зірочок. Мова: українська.";
            
        var body = new
        {
            contents = new[]
            {
                new { parts = new[] { new { text = prompt } } }
            }
        };
        
        for (int i = 0; i < 3; i++)
        {
            var response = await _http.PostAsJsonAsync(url, body);
            var raw = await response.Content.ReadAsStringAsync();

            if (response.IsSuccessStatusCode)
            {
                var json = JsonSerializer.Deserialize<JsonElement>(raw);

                if (!json.TryGetProperty("candidates", out var candidates))
                    return "❌ AI не повернув результат.";

                return candidates[0]
                    .GetProperty("content")
                    .GetProperty("parts")[0]
                    .GetProperty("text")
                    .GetString();
            }

            if ((int)response.StatusCode == 503)
            {
                await Task.Delay(2000);
                continue;
            }

            return "❌ Помилка AI: " + raw;
        }

        return "⚠️ AI перевантажений, спробуй пізніше.";
    }
}