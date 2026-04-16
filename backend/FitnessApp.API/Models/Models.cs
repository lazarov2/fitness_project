namespace FitnessApp.API.Models;

public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}

public class MuscleGroup
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string NameBg { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? Icon { get; set; }
}

public class Exercise
{
    public int Id { get; set; }
    public int MuscleGroupId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string NameBg { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? TargetArea { get; set; }
    public string? ImagePath { get; set; }
    public string? VideoPath { get; set; }
    public string Difficulty { get; set; } = "intermediate";
}

public class RegisterDto
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class LoginDto
{
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class AuthResponseDto
{
    public string Token { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
}
