using FitnessApp.API.Data;
using FitnessApp.API.Models;
using FitnessApp.API.Services;
using Microsoft.AspNetCore.Mvc;
using MySql.Data.MySqlClient;
using System.Data.Common;

namespace FitnessApp.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly DatabaseHelper _db;
    private readonly JwtService _jwtService;

    public AuthController(DatabaseHelper db, JwtService jwtService)
    {
        _db = db;
        _jwtService = jwtService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        using var connection = _db.GetConnection();
        await connection.OpenAsync();

        var checkCmd = new MySqlCommand(
            "SELECT COUNT(*) FROM users WHERE email=@e OR username=@u", connection);

        checkCmd.Parameters.AddWithValue("@e", dto.Email);
        checkCmd.Parameters.AddWithValue("@u", dto.Username);

        var exists = Convert.ToInt32(await checkCmd.ExecuteScalarAsync());
        if (exists > 0)
            return BadRequest("User exists");

        var hash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

        var insertCmd = new MySqlCommand(
            "INSERT INTO users (username,email,password_hash) VALUES (@u,@e,@p)", connection);

        insertCmd.Parameters.AddWithValue("@u", dto.Username);
        insertCmd.Parameters.AddWithValue("@e", dto.Email);
        insertCmd.Parameters.AddWithValue("@p", hash);

        await insertCmd.ExecuteNonQueryAsync();

        var user = new User
        {
            Id = (int)insertCmd.LastInsertedId,
            Username = dto.Username,
            Email = dto.Email
        };

        var token = _jwtService.GenerateToken(user);

        return Ok(new AuthResponseDto
        {
            Token = token,
            Username = user.Username,
            Email = user.Email
        });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        using var connection = _db.GetConnection();
        await connection.OpenAsync();

        var cmd = new MySqlCommand(
            "SELECT id, username, email, password_hash FROM users WHERE email=@e",
            connection);

        cmd.Parameters.AddWithValue("@e", dto.Email);

        using var reader = await cmd.ExecuteReaderAsync();

        if (!await reader.ReadAsync())
            return Unauthorized("Invalid credentials");

        var user = new User
        {
            Id = Convert.ToInt32(reader["id"]),
            Username = reader["username"].ToString(),
            Email = reader["email"].ToString(),
            PasswordHash = reader["password_hash"].ToString()
        };

        await reader.CloseAsync();

        if (!BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            return Unauthorized("Invalid credentials");

        var token = _jwtService.GenerateToken(user);

        return Ok(new AuthResponseDto
        {
            Token = token,
            Username = user.Username,
            Email = user.Email
        });
    }
}