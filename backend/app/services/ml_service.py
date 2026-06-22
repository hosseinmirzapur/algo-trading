import numpy as np
import pandas as pd


class MLService:
    def __init__(self):
        self.model = None

    def engineer_features(self, df: pd.DataFrame) -> pd.DataFrame:
        features = pd.DataFrame(index=df.index)
        features["returns"] = df["close"].pct_change()
        features["log_returns"] = np.log(df["close"] / df["close"].shift(1))

        delta = df["close"].diff()
        up = delta.clip(lower=0).rolling(14).mean()
        down = (-delta.clip(upper=0)).rolling(14).mean()
        features["rsi"] = 100 - (100 / (1 + up / down))

        ema12 = df["close"].ewm(span=12).mean()
        ema26 = df["close"].ewm(span=26).mean()
        features["macd"] = ema12 - ema26

        tr = pd.concat([
            df["high"] - df["low"],
            (df["high"] - df["close"].shift()).abs(),
            (df["low"] - df["close"].shift()).abs(),
        ], axis=1).max(axis=1)
        features["atr"] = tr.rolling(14).mean()

        for lag in [1, 2, 3, 5, 10]:
            features[f"return_lag_{lag}"] = features["returns"].shift(lag)

        features["vol_20"] = features["returns"].rolling(20).std()
        features["vol_60"] = features["returns"].rolling(60).std()

        return features.dropna()

    def train(self, df: pd.DataFrame) -> bool:
        try:
            import xgboost as xgb
            features = self.engineer_features(df)
            X = features.drop(columns=["returns", "log_returns"])
            y = (features["returns"] > 0).astype(int)
            self.model = xgb.XGBClassifier(
                n_estimators=500, max_depth=6, learning_rate=0.01,
                use_label_encoder=False, eval_metric="logloss",
            )
            self.model.fit(X, y)
            return True
        except Exception:
            return False

    def predict(self, df: pd.DataFrame) -> dict:
        if self.model is None:
            return {"direction": "NEUTRAL", "confidence": 0.5}
        try:
            features = self.engineer_features(df)
            X = features.drop(columns=["returns", "log_returns"], errors="ignore")
            proba = self.model.predict_proba(X.iloc[-1:])[0]
            up_conf = float(proba[1]) if len(proba) > 1 else 0.5
            return {
                "direction": "UP" if up_conf > 0.5 else "DOWN",
                "confidence": round(up_conf, 3),
            }
        except Exception:
            return {"direction": "NEUTRAL", "confidence": 0.5}
