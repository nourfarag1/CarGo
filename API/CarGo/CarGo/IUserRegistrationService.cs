using CarGo.Models.DTO;

namespace CarGo
{
    public interface IUserRegistrationService
    {
        Task RegisterUserAsync(RegisterDTO dto);
    }
}
