using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore;

namespace DinoPredictorAPI.Infrastructure;

public partial class DinoPredictorDbContext : DbContext
{
    public DinoPredictorDbContext(DbContextOptions<DinoPredictorDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<DinoType> DinoTypes { get; set; }
    public virtual DbSet<Language> Languages { get; set; }

    public virtual DbSet<DinoTypeTranslation> DinoTypeTranslations { get; set; }

    public virtual DbSet<PredictHistoryRequest> PredictHistoryRequests { get; set; }

    public virtual DbSet<PredictHistoryResult> PredictHistoryResults { get; set; }

    public virtual DbSet<RefreshToken> RefreshTokens { get; set; }

    public virtual DbSet<User> Users { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<DinoType>(entity =>
        {
            entity.HasIndex(e => e.Code, "UQ_DinoTypes_Code").IsUnique();

            entity.Property(e => e.Code)
                .HasMaxLength(50)
                .IsUnicode(false);
        });

        modelBuilder.Entity<Language>(entity =>
        {
            entity.HasIndex(e => e.Code, "UQ_Languages_Code").IsUnique();

            entity.Property(e => e.Code)
                .HasMaxLength(10)
                .IsUnicode(false);
            entity.Property(e => e.Name).HasMaxLength(50);
        });

        modelBuilder.Entity<DinoTypeTranslation>(entity =>
        {
            entity.HasKey(e => new { e.DinoTypeId, e.LanguageId });

            entity.Property(e => e.Name).HasMaxLength(100);

            entity.HasOne(d => d.Language).WithMany(p => p.DinoTypeTranslations)
                .HasForeignKey(d => d.LanguageId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_DinoTypeTranslations_Languages");

            entity.HasOne(d => d.DinoType).WithMany(p => p.DinoTypeTranslations)
                .HasForeignKey(d => d.DinoTypeId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_DinoTypeTranslations_DinoTypes");
        });

        modelBuilder.Entity<PredictHistoryRequest>(entity =>
        {
            entity.HasIndex(e => e.CreatedAt, "IX_PredictHistoryRequests_CreatedAt").IsDescending();

            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.CamImagePublicId)
                .HasMaxLength(255)
                .IsUnicode(false);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_PredictHistoryRequests_CreatedAt");
            entity.Property(e => e.ImagePublicId)
                .HasMaxLength(255)
                .IsUnicode(false);
            entity.Property(e => e.ModelVersion)
                .HasMaxLength(64)
                .IsUnicode(false);
            entity.Property(e => e.OriginalFileName).HasMaxLength(255);

            entity.HasIndex(e => new { e.UserId, e.CreatedAt }, "IX_PredictHistoryRequests_UserId_CreatedAt").IsDescending(false, true);

            entity.HasOne(d => d.User).WithMany(p => p.PredictHistoryRequests)
                .HasForeignKey(d => d.UserId)
                .OnDelete(DeleteBehavior.SetNull)
                .HasConstraintName("FK_PredictHistoryRequests_Users");
        });

        modelBuilder.Entity<PredictHistoryResult>(entity =>
        {
            entity.HasKey(e => new { e.RequestId, e.DinoTypeId });

            entity.HasIndex(e => new { e.DinoTypeId, e.RequestId }, "IX_PredictHistoryResults_Top1_DinoTypeId").HasFilter("([Rank]=(1))");

            entity.HasIndex(e => new { e.RequestId, e.Rank }, "UQ_PredictHistoryResults_RequestId_Rank").IsUnique();

            entity.Property(e => e.Probability).HasColumnType("decimal(5, 4)");

            entity.HasOne(d => d.DinoType).WithMany(p => p.PredictHistoryResults)
                .HasForeignKey(d => d.DinoTypeId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_PredictHistoryResults_DinoTypes");

            entity.HasOne(d => d.Request).WithMany(p => p.PredictHistoryResults)
                .HasForeignKey(d => d.RequestId)
                .HasConstraintName("FK_PredictHistoryResults_PredictHistoryRequests");
        });

        modelBuilder.Entity<RefreshToken>(entity =>
        {
            entity.HasKey(e => e.TokenHash);

            entity.HasIndex(e => e.UserId, "IX_RefreshTokens_UserId");

            entity.Property(e => e.TokenHash)
                .HasMaxLength(32)
                .IsFixedLength();
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_RefreshTokens_CreatedAt");
            entity.Property(e => e.ExpiresAt).HasPrecision(3);

            entity.HasOne(d => d.User).WithMany(p => p.RefreshTokens)
                .HasForeignKey(d => d.UserId)
                .HasConstraintName("FK_RefreshTokens_Users");
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(e => e.Email, "UQ_Users_Email").IsUnique();
            
            entity.HasIndex(e => e.GoogleSubject, "UQ_Users_GoogleSubject")
                .IsUnique()
                .HasFilter("([GoogleSubject] IS NOT NULL)");
            
            entity.Property(e => e.Id).ValueGeneratedNever();
            entity.Property(e => e.AvatarPublicId)
                .HasMaxLength(255)
                .IsUnicode(false);
            entity.Property(e => e.AvatarUrl)
                .HasMaxLength(2048)
                .IsUnicode(false);
            entity.Property(e => e.CreatedAt)
                .HasPrecision(3)
                .HasDefaultValueSql("(sysutcdatetime())", "DF_Users_CreatedAt");
            entity.Property(e => e.DisplayName).HasMaxLength(48);
            entity.Property(e => e.Email).HasMaxLength(254);
            entity.Property(e => e.GoogleSubject)
                .HasMaxLength(255)
                .IsUnicode(false);
            entity.Property(e => e.PasswordHash)
                .HasMaxLength(255)
                .IsUnicode(false);
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
