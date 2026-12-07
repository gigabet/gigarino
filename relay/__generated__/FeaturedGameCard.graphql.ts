/**
 * @generated SignedSource<<4ad15c4adaa4ab8838b11ac05e97fbd3>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type EventStatus = "ABANDONED" | "CANCELLED" | "ENDED" | "LIVE" | "POSTPONED" | "SCHEDULED" | "%future added value";
export type MarketKind = "anytime_goalscorer" | "both_teams_to_score" | "cards_both_teams" | "cards_both_teams_red" | "cards_over_under" | "corners_3_way" | "corners_away_over_under" | "corners_bands" | "corners_home_over_under" | "corners_over_under" | "correct_score" | "correct_set_score" | "deciding_set" | "double_chance" | "draw_no_bet" | "first_goal" | "first_set_winner" | "game_winner" | "handicap" | "last_goal" | "match_winner" | "next_goal" | "over_under" | "rest_of_game" | "set_correct_score" | "set_handicap" | "set_winner" | "teams_to_score" | "total_odd_even" | "%future added value";
export type OutcomeStatus = "OPEN" | "REMOVED" | "SUSPENDED" | "%future added value";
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
        readonly key: string;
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
