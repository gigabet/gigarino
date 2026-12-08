/**
 * @generated SignedSource<<a9166980ef750f4548cf23f5e3106b06>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type MarketKind = "anytime_goalscorer" | "away_over_under" | "both_teams_to_score" | "cards_both_teams" | "cards_both_teams_red" | "cards_over_under" | "corners_3_way" | "corners_away_over_under" | "corners_bands" | "corners_home_over_under" | "corners_over_under" | "correct_score" | "correct_set_score" | "deciding_set" | "double_chance" | "double_chance_goals_range" | "draw_no_bet" | "first_goal" | "first_set_winner" | "game_winner" | "goals_range" | "handicap" | "highest_scoring_period" | "home_over_under" | "last_goal" | "match_winner" | "next_goal" | "over_under" | "rest_of_game" | "result_btts" | "result_goals_range" | "result_total_goals" | "set_correct_score" | "set_handicap" | "set_winner" | "team_goals_range" | "team_to_score" | "teams_to_score" | "three_way_handicap" | "tied_after_regulation" | "total_goals_btts" | "total_odd_even" | "winning_margin" | "%future added value";
export type TradingStatus = "CLOSED" | "OPEN" | "SUSPENDED" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type LiveStripOdds$data = {
  readonly mainMarkets: ReadonlyArray<{
    readonly id: string;
    readonly kind: MarketKind;
    readonly " $fragmentSpreads": FragmentRefs<"LiveStripMarket">;
  }>;
  readonly tradingStatus: TradingStatus;
  readonly " $fragmentType": "LiveStripOdds";
};
export type LiveStripOdds$key = {
  readonly " $data"?: LiveStripOdds$data;
  readonly " $fragmentSpreads": FragmentRefs<"LiveStripOdds">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "LiveStripOdds",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "tradingStatus",
      "storageKey": null
    },
    {
      "alias": "mainMarkets",
      "args": [
        {
          "kind": "Literal",
          "name": "groups",
          "value": [
            "MAIN"
          ]
        }
      ],
      "concreteType": "Market",
      "kind": "LinkedField",
      "name": "markets",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "id",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "kind",
          "storageKey": null
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "LiveStripMarket"
        }
      ],
      "storageKey": "markets(groups:[\"MAIN\"])"
    }
  ],
  "type": "Event",
  "abstractKey": null
};

(node as any).hash = "f12b4333696985a7695a55f1e85ec416";

export default node;
