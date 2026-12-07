/**
 * @generated SignedSource<<3d5e2f855f645363584ad178605adeb5>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type MarketGroup = "CARDS" | "CORNERS" | "GAMES" | "GOALS" | "MAIN" | "PENALTIES" | "PLAYERS" | "POINTS" | "SPECIAL" | "%future added value";
export type MarketKind = "anytime_goalscorer" | "both_teams_to_score" | "cards_both_teams" | "cards_both_teams_red" | "cards_over_under" | "corners_3_way" | "corners_away_over_under" | "corners_bands" | "corners_home_over_under" | "corners_over_under" | "correct_score" | "correct_set_score" | "deciding_set" | "double_chance" | "draw_no_bet" | "first_goal" | "first_set_winner" | "game_winner" | "handicap" | "last_goal" | "match_winner" | "next_goal" | "over_under" | "rest_of_game" | "set_correct_score" | "set_handicap" | "set_winner" | "teams_to_score" | "total_odd_even" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type MarketGroups$data = {
  readonly markets: ReadonlyArray<{
    readonly groups: ReadonlyArray<MarketGroup>;
    readonly id: string;
    readonly index: number;
    readonly kind: MarketKind;
    readonly " $fragmentSpreads": FragmentRefs<"MarketCard">;
  } | null | undefined>;
  readonly " $fragmentType": "MarketGroups";
};
export type MarketGroups$key = {
  readonly " $data"?: MarketGroups$data;
  readonly " $fragmentSpreads": FragmentRefs<"MarketGroups">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "MarketGroups",
  "selections": [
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
          "kind": "RequiredField",
          "field": {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "groups",
            "storageKey": null
          },
          "action": "NONE"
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
          "name": "index",
          "storageKey": null
        },
        {
          "args": null,
          "kind": "FragmentSpread",
          "name": "MarketCard"
        }
      ],
      "storageKey": null
    }
  ],
  "type": "Event",
  "abstractKey": null
};

(node as any).hash = "5d59c1cbff785ebdc5acdfcdfb855377";

export default node;
