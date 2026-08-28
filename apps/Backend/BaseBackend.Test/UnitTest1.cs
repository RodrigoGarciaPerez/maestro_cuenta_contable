using BaseBackend.Domain.Common;
using FluentAssertions;

namespace BaseBackend.Test;

public class ResultTests
{
    [Fact]
    public void Success_result_should_have_IsSuccess_true()
    {
        var result = Result.Success();

        result.IsSuccess.Should().BeTrue();
        result.IsFailure.Should().BeFalse();
        result.Error.Should().BeNull();
    }

    [Fact]
    public void Failure_result_should_have_IsSuccess_false_and_contain_error()
    {
        const string errorMessage = "Something went wrong";

        var result = Result.Failure(errorMessage);

        result.IsSuccess.Should().BeFalse();
        result.IsFailure.Should().BeTrue();
        result.Error.Should().Be(errorMessage);
    }

    [Fact]
    public void Success_generic_result_should_expose_value()
    {
        var result = Result.Success(42);

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().Be(42);
    }

    [Fact]
    public void Failure_generic_result_should_throw_when_accessing_value()
    {
        var result = Result.Failure<int>("error");

        var act = () => result.Value;

        act.Should().Throw<InvalidOperationException>();
    }
}
