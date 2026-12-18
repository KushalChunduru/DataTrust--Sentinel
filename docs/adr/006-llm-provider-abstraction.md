# 6. LLM Provider Abstraction

Date: 2026-12-18

## Status
Accepted

## Context
The platform uses an LLM only to narrate findings in plain language (principle P10); it never makes quality, anomaly or access decisions. Deployments differ: some can use hosted APIs, while others are air-gapped and need self-hosted models. We want to avoid tying the code to one vendor.

## Decision
We define a provider-agnostic `LLMProvider` abstract base class with `generate(prompt, config) -> str`. Implementations are provided for OpenAI, Anthropic and local/Ollama. The provider is selected through configuration.

## Consequences
### Positive
- No vendor lock-in; providers can be swapped by configuration.
- Self-hosted models support air-gapped deployments.
- A single narrow interface is easy to mock in tests.

### Negative
- A least-common-denominator interface hides provider-specific features such as tool use and structured output.
- Three implementations must be maintained and tested.

### Risks
- Output quality and style vary between providers, so narration prompts need per-provider evaluation.
- Because the LLM is limited to narration, any future use for decisions would require revisiting this ADR and P10.
