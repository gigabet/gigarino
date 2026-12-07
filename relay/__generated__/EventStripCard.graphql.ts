/**
 * @generated SignedSource<<2384e51e8c7999b4d1999a05eb43c8bb>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type EventStatus = "ABANDONED" | "CANCELLED" | "ENDED" | "LIVE" | "POSTPONED" | "SCHEDULED" | "%future added value";
export type MarketKind = "anytime_goalscorer" | "both_teams_to_score" | "cards_both_teams" | "cards_both_teams_red" | "cards_over_under" | "corners_3_way" | "corners_away_over_under" | "corners_bands" | "corners_home_over_under" | "corners_over_under" | "correct_score" | "correct_set_score" | "deciding_set" | "double_chance" | "draw_no_bet" | "first_goal" | "first_set_winner" | "game_winner" | "handicap" | "last_goal" | "match_winner" | "next_goal" | "over_under" | "rest_of_game" | "set_correct_score" | "set_handicap" | "set_winner" | "teams_to_score" | "total_odd_even" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type EventStripCard$data = {
  readonly awayCompetitor: string;
  readonly homeCompetitor: string;
  readonly id: string;
  readonly markets: ReadonlyArray<{
    readonly id: string;
    readonly kind: MarketKind;
    readonly " $fragmentSpreads": FragmentRefs<"EventSidebarMarket">;
  }>;
  readonly startTime: string;
  readonly status: EventStatus;
  readonly " $fragmentType": "EventStripCard";
};
export type EventStripCard$key = {
  readonly " $data"?: EventStripCard$data;
  readonly " $fragmentSpreads": FragmentRefs<"EventStripCard">;
};

const node: ReaderFragment = (function(){
var v0 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "EventStripCard",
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
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "status",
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
          "args": null,
          "kind": "FragmentSpread",
          "name": "EventSidebarMarket"
        }
      ],
      "storageKey": "markets(groups:[\"MAIN\"])"
    }
  ],
  "type": "Event",
  "abstractKey": null
};
})();

(node as any).hash = "cd92a05490caa3823d62b33bfcdbf280";

export default node;
