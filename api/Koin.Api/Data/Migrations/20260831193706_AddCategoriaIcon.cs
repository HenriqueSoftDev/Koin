using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Koin.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddCategoriaIcon : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Icon",
                table: "categorias",
                type: "character varying(40)",
                maxLength: 40,
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Icon",
                table: "categorias");
        }
    }
}
