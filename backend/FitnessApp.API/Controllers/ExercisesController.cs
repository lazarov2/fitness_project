using FitnessApp.API.Data;
using FitnessApp.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using System.Data.Common;

namespace FitnessApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ExercisesController : ControllerBase
{
    private readonly DatabaseHelper _db;
    private readonly IWebHostEnvironment _env;

    public ExercisesController(DatabaseHelper db, IWebHostEnvironment env)
    {
        _db = db;
        _env = env;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        return Ok(await FetchExercises(null));
    }

    [HttpGet("by-muscle-group/{muscleGroupId}")]
    public async Task<IActionResult> GetByMuscleGroup(int muscleGroupId)
    {
        return Ok(await FetchExercises(muscleGroupId));
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        using var connection = _db.GetConnection();
        await connection.OpenAsync();

        var cmd = new MySqlCommand(
            "SELECT id, muscle_group_id, name, name_bg, description, target_area, image_path, video_path, difficulty FROM exercises WHERE id = @id",
            connection);

        cmd.Parameters.AddWithValue("@id", id);

        using var reader = await cmd.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
            return NotFound(new { message = "Упражнението не е намерено." });

        return Ok(MapExercise(reader));
    }

    [HttpPost("{id}/upload-image")]
    public async Task<IActionResult> UploadImage(int id, IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "Файлът е задължителен." });

        var uploadsDir = Path.Combine(_env.WebRootPath, "uploads", "images");
        Directory.CreateDirectory(uploadsDir);

        var fileName = $"exercise_{id}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
        var fullPath = Path.Combine(uploadsDir, fileName);

        using (var stream = new FileStream(fullPath, FileMode.Create))
            await file.CopyToAsync(stream);

        var dbPath = $"/uploads/images/{fileName}";

        using var connection = _db.GetConnection();
        await connection.OpenAsync();

        var cmd = new MySqlCommand(
            "UPDATE exercises SET image_path = @path WHERE id = @id",
            connection);

        cmd.Parameters.AddWithValue("@path", dbPath);
        cmd.Parameters.AddWithValue("@id", id);

        await cmd.ExecuteNonQueryAsync();

        return Ok(new { imagePath = dbPath });
    }

    [HttpPost("{id}/upload-video")]
    public async Task<IActionResult> UploadVideo(int id, IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "Файлът е задължителен." });

        var uploadsDir = Path.Combine(_env.WebRootPath, "uploads", "videos");
        Directory.CreateDirectory(uploadsDir);

        var fileName = $"exercise_{id}_{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
        var fullPath = Path.Combine(uploadsDir, fileName);

        using (var stream = new FileStream(fullPath, FileMode.Create))
            await file.CopyToAsync(stream);

        var dbPath = $"/uploads/videos/{fileName}";

        using var connection = _db.GetConnection();
        await connection.OpenAsync();

        var cmd = new MySqlCommand(
            "UPDATE exercises SET video_path = @path WHERE id = @id",
            connection);

        cmd.Parameters.AddWithValue("@path", dbPath);
        cmd.Parameters.AddWithValue("@id", id);

        await cmd.ExecuteNonQueryAsync();

        return Ok(new { videoPath = dbPath });
    }

    private async Task<List<Exercise>> FetchExercises(int? muscleGroupId)
    {
        var exercises = new List<Exercise>();

        using var connection = _db.GetConnection();
        await connection.OpenAsync();

        var sql = "SELECT id, muscle_group_id, name, name_bg, description, target_area, image_path, video_path, difficulty FROM exercises";

        if (muscleGroupId.HasValue)
            sql += " WHERE muscle_group_id = @mgId";

        sql += " ORDER BY id";

        var cmd = new MySqlCommand(sql, connection);

        if (muscleGroupId.HasValue)
            cmd.Parameters.AddWithValue("@mgId", muscleGroupId.Value);

        using var reader = await cmd.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            exercises.Add(MapExercise(reader));
        }

        return exercises;
    }

    private Exercise MapExercise(DbDataReader reader)
    {
        return new Exercise
        {
            Id = Convert.ToInt32(reader["id"]),
            MuscleGroupId = Convert.ToInt32(reader["muscle_group_id"]),
            Name = reader["name"].ToString(),
            NameBg = reader["name_bg"].ToString(),
            Description = reader["description"] == DBNull.Value ? null : reader["description"].ToString(),
            TargetArea = reader["target_area"] == DBNull.Value ? null : reader["target_area"].ToString(),
            ImagePath = reader["image_path"] == DBNull.Value ? null : reader["image_path"].ToString(),
            VideoPath = reader["video_path"] == DBNull.Value ? null : reader["video_path"].ToString(),
            Difficulty = reader["difficulty"].ToString()
        };
    }
}