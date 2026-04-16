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
public class MuscleGroupsController : ControllerBase
{
    private readonly DatabaseHelper _db;

    public MuscleGroupsController(DatabaseHelper db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var groups = new List<MuscleGroup>();

        using var connection = _db.GetConnection();
        await connection.OpenAsync();

        var cmd = new MySqlCommand(
            "SELECT id, name, name_bg, description, icon FROM muscle_groups ORDER BY id",
            connection);

        using var reader = await cmd.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            groups.Add(MapMuscleGroup(reader));
        }

        return Ok(groups);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        using var connection = _db.GetConnection();
        await connection.OpenAsync();

        var cmd = new MySqlCommand(
            "SELECT id, name, name_bg, description, icon FROM muscle_groups WHERE id = @id",
            connection);

        cmd.Parameters.AddWithValue("@id", id);

        using var reader = await cmd.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
            return NotFound(new { message = "Мускулната група не е намерена." });

        return Ok(MapMuscleGroup(reader));
    }

    private MuscleGroup MapMuscleGroup(DbDataReader reader)
    {
        return new MuscleGroup
        {
            Id = Convert.ToInt32(reader["id"]),
            Name = reader["name"].ToString(),
            NameBg = reader["name_bg"].ToString(),
            Description = reader["description"] == DBNull.Value ? null : reader["description"].ToString(),
            Icon = reader["icon"] == DBNull.Value ? null : reader["icon"].ToString()
        };
    }
}