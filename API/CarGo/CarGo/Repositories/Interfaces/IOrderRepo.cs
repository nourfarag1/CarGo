using CarGo.Models.Domain;

namespace CarGo.Repositories.Interfaces
{
    public interface IOrderRepo
    {
        Task<IEnumerable<Order>> GetOrdersByClientAsync(string clientId);
        Task<IEnumerable<Order>> GetOrdersByServiceProviderAsync(string serviceProviderId);
        Task AddOrderAsync(Order order);
        Task UpdateOrderStatusAsync(int orderId, string status);
    }
}
