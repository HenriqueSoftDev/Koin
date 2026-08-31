using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Koin.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddLancamentos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "lancamentos",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    Data = table.Column<DateOnly>(type: "date", nullable: false),
                    Descricao = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    Valor = table.Column<decimal>(type: "numeric(18,2)", nullable: false),
                    Tipo = table.Column<int>(type: "integer", nullable: false),
                    Classe = table.Column<int>(type: "integer", nullable: true),
                    FormaPagamento = table.Column<int>(type: "integer", nullable: true),
                    Pago = table.Column<bool>(type: "boolean", nullable: false),
                    CategoriaId = table.Column<Guid>(type: "uuid", nullable: true),
                    Recorrente = table.Column<bool>(type: "boolean", nullable: false),
                    RecorrenciaId = table.Column<Guid>(type: "uuid", nullable: true),
                    CartaoId = table.Column<Guid>(type: "uuid", nullable: true),
                    CompraId = table.Column<Guid>(type: "uuid", nullable: true),
                    ParcelaAtual = table.Column<int>(type: "integer", nullable: true),
                    ParcelaTotal = table.Column<int>(type: "integer", nullable: true),
                    UserId = table.Column<string>(type: "character varying(64)", maxLength: 64, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_lancamentos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_lancamentos_categorias_CategoriaId",
                        column: x => x.CategoriaId,
                        principalTable: "categorias",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.SetNull);
                });

            migrationBuilder.CreateIndex(
                name: "IX_lancamentos_CategoriaId",
                table: "lancamentos",
                column: "CategoriaId");

            migrationBuilder.CreateIndex(
                name: "IX_lancamentos_RecorrenciaId",
                table: "lancamentos",
                column: "RecorrenciaId");

            migrationBuilder.CreateIndex(
                name: "IX_lancamentos_UserId_Data",
                table: "lancamentos",
                columns: new[] { "UserId", "Data" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "lancamentos");
        }
    }
}
