using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Explorer.Api.Controllers;

[ApiController]
public abstract class BaseApiController : ControllerBase
{
    protected IMediator Sender { get; }

    protected BaseApiController(IMediator sender)
    {
        Sender = sender;
    }
}
