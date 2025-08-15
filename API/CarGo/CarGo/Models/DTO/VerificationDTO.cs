namespace CarGo.Models.DTO
{
    public class VerificationDTO
    {
        public string Email { get; set; }      // Email of the user
        public string VerificationCode { get; set; }  // Code that was sent to user's email
    }
}
