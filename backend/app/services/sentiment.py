from typing import List, Dict


class SentimentService:
    def __init__(self):
        self.vader = None
        try:
            from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
            self.vader = SentimentIntensityAnalyzer()
        except ImportError:
            pass

    def analyze_text(self, text: str) -> Dict[str, float]:
        if self.vader:
            scores = self.vader.polarity_scores(text)
            return {
                "positive": scores["pos"],
                "negative": scores["neg"],
                "neutral": scores["neu"],
                "compound": scores["compound"],
                "confidence": abs(scores["compound"]),
            }
        return {"positive": 0.33, "negative": 0.33, "neutral": 0.34, "compound": 0.0, "confidence": 0.0}

    def analyze_multiple(self, texts: List[str]) -> dict:
        if not texts:
            return {"net_sentiment": 0.0, "confidence": 0.0, "positive_pct": 0.0, "negative_pct": 0.0}

        results = [self.analyze_text(t) for t in texts]
        return {
            "net_sentiment": round(sum(r["compound"] for r in results) / len(results), 3),
            "confidence": round(sum(r["confidence"] for r in results) / len(results), 3),
            "positive_pct": round(sum(r["positive"] for r in results) / len(results), 3),
            "negative_pct": round(sum(r["negative"] for r in results) / len(results), 3),
        }

    def detect_divergence(self, price_change: float, sentiment: float) -> bool:
        return (price_change > 0.02 and sentiment < -0.1) or (price_change < -0.02 and sentiment > 0.1)
