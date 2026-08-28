# ──────────────────────────────────────────────────────────────────────────────
# Stage 1: Restore — copy only project/solution files to maximize layer caching
# ──────────────────────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS restore
WORKDIR /src

COPY global.json .
COPY nuget.config .
COPY Directory.Build.props .
COPY Directory.Packages.props .
COPY BaseBackend.sln .
COPY BaseBackend.API/BaseBackend.API.csproj                         BaseBackend.API/
COPY BaseBackend.Application/BaseBackend.Application.csproj         BaseBackend.Application/
COPY BaseBackend.Domain/BaseBackend.Domain.csproj                   BaseBackend.Domain/
COPY BaseBackend.Infrastructure/BaseBackend.Infrastructure.csproj   BaseBackend.Infrastructure/
COPY BaseBackend.Test/BaseBackend.Test.csproj                       BaseBackend.Test/

RUN dotnet restore BaseBackend.sln

# ──────────────────────────────────────────────────────────────────────────────
# Stage 2: Publish
# ──────────────────────────────────────────────────────────────────────────────
FROM restore AS publish
COPY . .
RUN dotnet publish BaseBackend.API/BaseBackend.API.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish

# ──────────────────────────────────────────────────────────────────────────────
# Stage 3: Runtime image
# ──────────────────────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

EXPOSE 8080

COPY --from=publish /app/publish .

ENTRYPOINT ["dotnet", "BaseBackend.API.dll"]
