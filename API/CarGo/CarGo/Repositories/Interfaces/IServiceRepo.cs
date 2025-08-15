using CarGo.Models.Domain;

namespace CarGo.Repositories.Interfaces
{
    public interface IServiceRepo
    {
        Task<IEnumerable<Service>> GetAllServicesAsync();
        Task<Service> GetServiceByIdAsync(int id);
        Task AddServiceAsync(Service service);
    }
}
