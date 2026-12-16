/**
 * @generated SignedSource<<9001a843fb5f4c8f84c4adad833852b6>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type MarketKind = "anytime_goalscorer" | "away_over_under" | "both_teams_to_score" | "cards_both_teams" | "cards_both_teams_red" | "cards_over_under" | "corners_3_way" | "corners_away_over_under" | "corners_bands" | "corners_home_over_under" | "corners_over_under" | "correct_score" | "correct_set_score" | "deciding_set" | "double_chance" | "double_chance_goals_range" | "draw_no_bet" | "first_goal" | "first_set_winner" | "game_winner" | "goals_range" | "handicap" | "highest_scoring_period" | "home_over_under" | "last_goal" | "match_winner" | "next_goal" | "over_under" | "rest_of_game" | "result_btts" | "result_goals_range" | "result_total_goals" | "set_correct_score" | "set_handicap" | "set_winner" | "team_goals_range" | "team_to_score" | "teams_to_score" | "three_way_handicap" | "tied_after_regulation" | "total_goals_btts" | "total_odd_even" | "winning_margin" | "%future added value";
export type MarketPeriod = "FIFTH_SET" | "FIRST_HALF" | "FIRST_PERIOD" | "FIRST_SET" | "FOURTH_PERIOD" | "FOURTH_SET" | "FULL_TIME" | "INCLUDING_OVERTIME" | "SECOND_HALF" | "SECOND_PERIOD" | "SECOND_SET" | "SEVENTH_SET" | "SIXTH_SET" | "THIRD_PERIOD" | "THIRD_SET" | "%future added value";
export type OutcomeStatus = "OPEN" | "REMOVED" | "SUSPENDED" | "%future added value";
export type SportKey = "basketball" | "e_ice_hockey" | "ebasketball" | "esoccer" | "etennis" | "football" | "handball" | "ice_hockey" | "table_tennis" | "tennis" | "volleyball" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type ListViewMarkets$data = {
  readonly markets: ReadonlyArray<{
    readonly id: string;
    readonly kind: MarketKind;
    readonly line: any | null | undefined;
    readonly outcomes: ReadonlyArray<{
      readonly price: any;
      readonly status: OutcomeStatus;
    }>;
    readonly period: MarketPeriod;
    readonly " $fragmentSpreads": FragmentRefs<"ListViewMarket">;
  }>;
  readonly sport: {
    readonly key: SportKey;
  };
  readonly " $fragmentType": "ListViewMarkets";
};
export type ListViewMarkets$key = {
  readonly " $data"?: ListViewMarkets$data;
  readonly " $fragmentSpreads": FragmentRefs<"ListViewMarkets">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "ListViewMarkets",
  "selections": [
    {
      "alias": null,
      "args": null,
      "concreteType": "Sport",
      "kind": "LinkedField",
      "name": "sport",
      "plural": false,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "key",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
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
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "period",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "line",
          "storageKey": null
        },
        {
          "alias": null,
          "args": null,
          "concreteType": "Outcome",
          "kind": "LinkedField",
          "name": "outcomes",
          "plural": true,
          "selections": [
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "price",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "status",
              "storageKey": null
            }
          ],
          "storageKey": null
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "ListViewMarket"
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Event",
  "abstractKey": null
};

(node as any).hash = "5402cdd6442b9c50678119ffaebc0edd";

export default node;
