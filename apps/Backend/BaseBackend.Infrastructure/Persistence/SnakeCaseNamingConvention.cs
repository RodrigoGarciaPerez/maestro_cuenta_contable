using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace BaseBackend.Infrastructure.Persistence;

public static class SnakeCaseNamingConvention
{
    public static string ToSnakeCase(string input)
    {
        if (string.IsNullOrEmpty(input))
            return input;

        var snakeCase = Regex.Replace(input, "([a-z0-9])([A-Z])", "$1_$2");
        snakeCase = Regex.Replace(snakeCase, "([A-Z]+)([A-Z][a-z])", "$1_$2");
        return snakeCase.ToLowerInvariant();
    }

    public static void ApplySnakeCaseNaming(this ModelBuilder modelBuilder)
    {
        foreach (var entity in modelBuilder.Model.GetEntityTypes())
        {
            var tableName = entity.GetTableName();
            if (tableName is not null)
                entity.SetTableName(ToSnakeCase(tableName));

            foreach (var property in entity.GetProperties())
                property.SetColumnName(ToSnakeCase(property.Name));

            foreach (var index in entity.GetIndexes())
            {
                var prefix = index.IsUnique ? "uk_" : "ix_";
                var snakeTable = ToSnakeCase(entity.GetTableName() ?? entity.ClrType.Name);
                var columnNames = string.Join("_", index.Properties.Select(p => ToSnakeCase(p.Name)));
                index.SetDatabaseName($"{prefix}{snakeTable}_{columnNames}");
            }

            foreach (var foreignKey in entity.GetForeignKeys())
            {
                var dependentTable = ToSnakeCase(foreignKey.DeclaringEntityType.GetTableName() ?? foreignKey.DeclaringEntityType.ClrType.Name);
                var principalTable = ToSnakeCase(foreignKey.PrincipalEntityType.GetTableName() ?? foreignKey.PrincipalEntityType.ClrType.Name);
                foreignKey.SetConstraintName($"fk_{dependentTable}_{principalTable}");
            }
        }
    }
}
