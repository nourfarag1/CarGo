namespace CarGo
{
    public interface IEmailSender
    {
        Task SendVerificationEmailAsync(string userName, string userEmail);
        Task SendOrderConfirmationAsync(string userName);
    }
}
