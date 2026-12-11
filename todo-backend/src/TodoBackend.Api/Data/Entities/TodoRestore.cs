namespace TodoBackend.Api.Data.Entities;

public sealed class TodoRestore
{
    public required string Username { get; init; }
    public Guid OperationId { get; init; }
    public int TodoId { get; init; }
}
