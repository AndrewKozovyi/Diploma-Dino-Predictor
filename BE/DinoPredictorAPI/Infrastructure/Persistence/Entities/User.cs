using System;
using System.Collections.Generic;

namespace DinoPredictorAPI.Infrastructure;

public partial class User
{
    public Guid Id { get; set; }
    public string DisplayName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string? PasswordHash { get; set; }
    public string? GoogleSubject { get; set; }
    public string? AvatarPublicId { get; set; }
    public string? AvatarUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public virtual ICollection<PredictHistoryRequest> PredictHistoryRequests { get; set; } = new List<PredictHistoryRequest>();
    public virtual ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
}
