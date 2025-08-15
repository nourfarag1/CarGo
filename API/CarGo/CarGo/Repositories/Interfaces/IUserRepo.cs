using CarGo.Data;
using CarGo.Models.Domain;

namespace CarGo.Repositories.Interfaces
{
    public interface IUserRepo
    {
        Task<User> GetUserByIdAsync(string id);
        Task<IEnumerable<User>> GetUserByRoleAsync(string role);
    }
}
