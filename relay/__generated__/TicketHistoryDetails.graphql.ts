/**
 * @generated SignedSource<<96fa13c6f7ebc7be6cf6e8ec2259cdb0>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ReaderFragment } from 'relay-runtime';
export type TicketStatus = "ACCEPTED" | "CASHED_OUT" | "CASHOUT_PENDING" | "LOST" | "PARTIALLY_CASHED_OUT" | "PENDING_ACCEPTANCE" | "REJECTED" | "VOID" | "WON" | "%future added value";
export type TicketType = "MULTIPLE" | "SINGLE" | "SYSTEM" | "%future added value";
import { FragmentRefs } from "relay-runtime";
export type TicketHistoryDetails$data = {
  readonly betType: TicketType;
  readonly createdAt: string;
  readonly id: string;
  readonly items: ReadonlyArray<{
    readonly banker: boolean;
  }>;
  readonly resettled: boolean;
  readonly resettlementSeen: boolean;
  readonly status: TicketStatus;
  readonly systemSize: number | null | undefined;
  readonly " $fragmentSpreads": FragmentRefs<"TicketCardDetails" | "TicketReference">;
  readonly " $fragmentType": "TicketHistoryDetails";
};
export type TicketHistoryDetails$key = {
  readonly " $data"?: TicketHistoryDetails$data;
  readonly " $fragmentSpreads": FragmentRefs<"TicketHistoryDetails">;
};

const node: ReaderFragment = {
  "argumentDefinitions": [],
  "kind": "Fragment",
  "metadata": null,
  "name": "TicketHistoryDetails",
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
      "name": "betType",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "systemSize",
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
      "args": null,
      "kind": "ScalarField",
      "name": "createdAt",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resettled",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "kind": "ScalarField",
      "name": "resettlementSeen",
      "storageKey": null
    },
    {
      "alias": null,
      "args": null,
      "concreteType": "TicketItem",
      "kind": "LinkedField",
      "name": "items",
      "plural": true,
      "selections": [
        {
          "alias": null,
          "args": null,
          "kind": "ScalarField",
          "name": "banker",
          "storageKey": null
        }
      ],
      "storageKey": null
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "TicketCardDetails"
    },
    {
      "args": null,
      "kind": "FragmentSpread",
      "name": "TicketReference"
    }
  ],
  "type": "Ticket",
  "abstractKey": null
};

(node as any).hash = "29026d64c0fd3151e06bad50b61a339d";

export default node;
