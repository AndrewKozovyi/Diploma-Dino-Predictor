var builder = WebApplication.CreateBuilder(args);

builder.AddUploadLimits();
builder
    .Services.AddControllers()
    .AddJsonOptions(options => options.JsonSerializerOptions.AllowOutOfOrderMetadataProperties = true)
    .AddODataApi();
builder.Services.AddOpenApi();
builder.Services.AddPersistence(builder.Configuration, builder.Environment);
builder.Services.AddInference();
builder.Services.AddErrorHandling();
builder.Services.AddRequestLanguages();
builder.Services.AddFrontendCors(builder.Configuration);
builder.Services.AddImageStorage();
builder.Services.AddScoped<IPredictionsService, PredictionsService>();
builder.Services.AddScoped<IDinoTypesService, DinoTypesService>();
builder.Services.AddAccounts(builder.Configuration);

var app = builder.Build();

app.UseCors();
app.UseExceptionHandler();
app.UseAccount();
app.MapControllers();
app.MigrateDatabase();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options => options.SwaggerEndpoint("/openapi/v1.json", "DinoPredictorAPI"));
}

app.MapHealthChecks("/health");

app.Run();
