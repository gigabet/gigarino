/**
 * @generated SignedSource<<d09b0d6a66c68a48e627875a0916bf3a>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type EventStatus = "ABANDONED" | "CANCELLED" | "ENDED" | "LIVE" | "POSTPONED" | "SCHEDULED" | "%future added value";
export type MarketKind = "anytime_goalscorer" | "away_over_under" | "both_teams_to_score" | "cards_both_teams" | "cards_both_teams_red" | "cards_over_under" | "corners_3_way" | "corners_away_over_under" | "corners_bands" | "corners_home_over_under" | "corners_over_under" | "correct_score" | "correct_set_score" | "deciding_set" | "double_chance" | "double_chance_goals_range" | "draw_no_bet" | "first_goal" | "first_set_winner" | "game_winner" | "goals_range" | "handicap" | "highest_scoring_period" | "home_over_under" | "last_goal" | "match_winner" | "next_goal" | "over_under" | "rest_of_game" | "result_btts" | "result_goals_range" | "result_total_goals" | "set_correct_score" | "set_handicap" | "set_winner" | "team_goals_range" | "team_to_score" | "teams_to_score" | "three_way_handicap" | "tied_after_regulation" | "total_goals_btts" | "total_odd_even" | "winning_margin" | "%future added value";
export type OutcomeStatus = "OPEN" | "REMOVED" | "SUSPENDED" | "%future added value";
export type SportKey = "basketball" | "e_ice_hockey" | "ebasketball" | "esoccer" | "etennis" | "football" | "handball" | "ice_hockey" | "table_tennis" | "tennis" | "volleyball" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type FeaturedGameCard$data = {
  readonly selections: ReadonlyArray<{
    readonly event: {
      readonly awayCompetitor: string;
      readonly homeCompetitor: string;
      readonly id: string;
      readonly markets: ReadonlyArray<{
        readonly id: string;
        readonly kind: MarketKind;
        readonly outcomes: ReadonlyArray<{
          readonly id: string;
          readonly index: number;
          readonly key: string;
          readonly name: string;
          readonly price: any;
          readonly status: OutcomeStatus;
        }>;
      }>;
      readonly sport: {
        readonly key: SportKey;
      };
      readonly startTime: string;
      readonly status: EventStatus;
      readonly tournament: {
        readonly name: string;
      };
    } | null | undefined;
  }>;
  readonly validTo: any | null | undefined;
  readonly " $fragmentType": "FeaturedGameCard";
};
export type FeaturedGameCard$key = {
  readonly " $data"?: FeaturedGameCard$data;
  readonly " $fragmentSpreads": FragmentRefs<"FeaturedGameCard">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "status",
  "storageKey": null
},
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "key",
  "storageKey": null
},
v3 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "name",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "FeaturedGameCard",
  "selections": [
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "validTo",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "FeaturedBetSelection",
      "kind": "LinkedField",
      "name": "selections",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "concreteType": "Event",
          "kind": "LinkedField",
          "name": "event",
          "plural": false,
          "selections": [
            (v0/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "homeCompetitor",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "awayCompetitor",
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "kind": "ScalarField",
              "name": "startTime",
              "storageKey": null
            },
            (v1/*:: as any*/),
            {
              "alias": null,
              "args": null,
              "concreteType": "Sport",
              "kind": "LinkedField",
              "name": "sport",
              "plural": false,
              "selections": [
                (v2/*:: as any*/)
              ],
              "storageKey": null
            },
            {
              "alias": null,
              "args": null,
              "concreteType": "Tournament",
              "kind": "LinkedField",
              "name": "tournament",
              "plural": false,
              "selections": [
                (v3/*:: as any*/)
              ],
              "storageKey": null
            },
            {
              "alias": null,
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
                (v0/*:: as any*/),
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
                  "concreteType": "Outcome",
                  "kind": "LinkedField",
                  "name": "outcomes",
                  "plural": true,
                  "selections": [
                    (v0/*:: as any*/),
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "index",
                      "storageKey": null
                    },
                    (v3/*:: as any*/),
                    (v2/*:: as any*/),
                    {
                      "alias": null,
                      "args": null,
                      "kind": "ScalarField",
                      "name": "price",
                      "storageKey": null
                    },
                    (v1/*:: as any*/)
                  ],
                  "storageKey": null
                }
              ],
              "storageKey": "markets(groups:[\"MAIN\"])"
            }
          ],
          "storageKey": null
        }
      ],
      "storageKey": null
    }
  ],
  "type": "FeaturedBet",
  "abstractKey": null
};
})();

(node as any).hash = "b0890316fa7a9266af0d85bca5658393";

export default node;
