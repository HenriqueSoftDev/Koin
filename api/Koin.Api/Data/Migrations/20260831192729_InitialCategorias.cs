using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Koin.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialCategorias : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "categorias",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Nome = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                    Cor = table.Column<string>(type: "character varying(32)", maxLength: 32, nullable: false),
                    Descricao = table.Column<string>(type: "character varying(280)", maxLength: 280, nullable: true),
                    Tipo = table.Column<int>(type: "integer", nullable: false),
                    UserId = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_categorias", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_categorias_UserId_Tipo_Nome",
                table: "categorias",
                columns: new[] { "UserId", "Tipo", "Nome" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "categorias");
        }
    }
}
