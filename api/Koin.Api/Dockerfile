# syntax=docker/dockerfile:1

# --- build ---
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Koin.Api.csproj ./
RUN dotnet restore
COPY . ./
RUN dotnet publish -c Release -o /app /p:UseAppHost=false

# --- runtime ---
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app ./
# O Render define a variavel PORT em runtime; o Program.cs faz o bind nela.
ENV ASPNETCORE_ENVIRONMENT=Production
ENTRYPOINT ["dotnet", "Koin.Api.dll"]
