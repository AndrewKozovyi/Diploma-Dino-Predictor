using Microsoft.Data.SqlClient;

namespace DinoPredictorAPI.Application;

public static class UniqueUsers
{
    private const int UniqueIndexViolation = 2601;
    private const int UniqueConstraintViolation = 2627;

    public static async Task SaveUserAsync(this DinoPredictorDbContext db, CancellationToken ct)
    {
        try
        {
            await db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException ex)
            when (ex.InnerException is SqlException { Number: UniqueIndexViolation or UniqueConstraintViolation } sql
                && sql.Message.Contains("UQ_Users_Email", StringComparison.Ordinal)
            )
        {
            throw new AccountException(AccountErrors.EmailTaken, ex);
        }
    }
}
