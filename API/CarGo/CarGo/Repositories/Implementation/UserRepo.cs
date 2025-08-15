using CarGo.Data;
using CarGo.Models.Domain;
using CarGo.Repositories.Interfaces;
using Microsoft.AspNetCore.Identity;

namespace CarGo.Repositories.Implementation
{
    public class UserRepo : IUserRepo
    {
        private readonly UserManager<User> _userManager;

        private readonly AppDbContext _context;

        public UserRepo(AppDbContext context, UserManager<User> userManager)
        {
            _context = context;
            _userManager = userManager;
        }


        public UserRepo(AppDbContext context)
        {
            _context = context;
        }

        public async Task<User> GetUserByIdAsync(string id)
        {
            return await _context.Users.FindAsync(id);
        }

        public async Task<IEnumerable<User>> GetUserByRoleAsync(string role)
        {
            var usersInRole = await _userManager.GetUsersInRoleAsync(role);
            return usersInRole;
        }
    }
}
