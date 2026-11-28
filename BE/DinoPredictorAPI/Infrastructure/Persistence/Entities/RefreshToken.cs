using System;
using System.Collections.Generic;

namespace DinoPredictorAPI.Infrastructure;

public partial class RefreshToken
{
    public byte[] TokenHash { get; set; } = null!;
    public Guid UserId { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime ExpiresAt { get; set; }
    public virtual User User { get; set; } = null!;
}
