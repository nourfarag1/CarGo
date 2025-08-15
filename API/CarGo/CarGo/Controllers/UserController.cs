using CarGo.Data;
using CarGo.Models.Domain;
using CarGo.Models.DTO;
using CarGo.SignalR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CarGo.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly UserManager<User> _userManager;
        private readonly RealTimeNotificationService _realTimeNotificationService;
        private readonly AppDbContext _appDbContext;

        public UserController(UserManager<User> userManager, RealTimeNotificationService realTimeNotificationService, AppDbContext appDbContext)
        {
            _userManager = userManager;
            _realTimeNotificationService = realTimeNotificationService;
            _appDbContext = appDbContext;
        }

        [HttpGet("{username}")]
        [Authorize] // Optional if authorization is required
        public async Task<IActionResult> GetByUsername(string username)
        {
            if (string.IsNullOrEmpty(username))
            {
                return BadRequest("Username is required.");
            }

            // Fetch the user from Identity based on UserName
            var user = await _userManager.FindByNameAsync(username);
            if (user == null)
            {
                return NotFound($"User with username '{username}' not found.");
            }

            // Return a sanitized response, including TotalEarnings if it's a service provider
            var result = new
            {
                user.Id,
                user.UserName,
                user.FullName,
                user.ClientOrders,
                user.Email,
                user.Latitude,
                user.Longitude,
                TotalEarnings = user.TotalEarnings // Include TotalEarnings
            };

            return Ok(result);
        }

        [HttpPut("{username}/location")]
        public async Task<IActionResult> UpdateLocation(string username, [FromBody] LocationDto locationDto)
        {
            if (locationDto == null)
            {
                return BadRequest("Invalid location data.");
            }

            // Find the user by their username
            var user = await _userManager.FindByNameAsync(username);

            if (user == null)
            {
                return NotFound("User not found.");
            }

            // Update user's location in the database
            user.Latitude = locationDto.Latitude;
            user.Longitude = locationDto.Longitude;

            var updateResult = await _userManager.UpdateAsync(user);
            if (!updateResult.Succeeded)
            {
                return BadRequest("Failed to update location.");
            }

            // Notify others about the location update
            await _realTimeNotificationService.UpdateServiceProviderLocation(username,
                NotificationHub.GetConnectionId(username),
                locationDto.Latitude,
                locationDto.Longitude);

            return NoContent();
        }

        [HttpPut("UpdateConnectionId/{userId}")]
        public async Task<IActionResult> UpdateConnectionId(string userId, [FromBody] string connectionId)
        {
            var user = await _appDbContext.Users.FindAsync(userId);
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.ConnectionId = connectionId;
            await _appDbContext.SaveChangesAsync();

            return Ok(new { message = "ConnectionId updated successfully" });
        }
    }

    // DTO for updating user information
    public class UpdateUserDto
    {
        public string Email { get; set; }
        public double Latitude { get; set; } // Add more properties as needed
        public double Longitude { get; set; } // Add more properties as needed
    }
}
