import numpy as np


class ChronosService:
    def __init__(self):
        self.pipeline = None
        try:
            from chronos import ChronosPipeline
            self.pipeline = ChronosPipeline.from_pretrained(
                "amazon/chronos-tiny",
                device_map="cpu",
                torch_dtype="float32",
            )
        except Exception:
            pass

    def predict(self, closes: list[float]) -> dict:
        prices = np.array(closes[-120:], dtype=np.float32)

        if self.pipeline is None:
            return self._momentum_fallback(prices)

        try:
            import torch
            context = torch.tensor(prices).unsqueeze(0)
            forecast = self.pipeline.predict(context=context, prediction_length=12, num_samples=20)
            median = forecast.squeeze().median(dim=0).values.numpy()
            pct = (float(median[-1]) - prices[-1]) / prices[-1]

            if pct > 0.005:
                return {"direction": "UP", "confidence": round(min(0.5 + abs(pct) * 10, 0.85), 3)}
            elif pct < -0.005:
                return {"direction": "DOWN", "confidence": round(min(0.5 + abs(pct) * 10, 0.85), 3)}
            return {"direction": "SIDEWAYS", "confidence": 0.55}
        except Exception:
            return self._momentum_fallback(prices)

    def _momentum_fallback(self, prices: np.ndarray) -> dict:
        if len(prices) < 20:
            return {"direction": "SIDEWAYS", "confidence": 0.5}
        momentum = (prices[-1] - prices[-20]) / prices[-20]
        if momentum > 0.02:
            return {"direction": "UP", "confidence": 0.6}
        elif momentum < -0.02:
            return {"direction": "DOWN", "confidence": 0.6}
        return {"direction": "SIDEWAYS", "confidence": 0.55}
