/**
 * @generated SignedSource<<12fa749b3b9b2bb6e6f29d93b749493c>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import { ConcreteRequest } from 'relay-runtime';
import { FragmentRefs } from "relay-runtime";
export type SportKey = "basketball" | "e_ice_hockey" | "ebasketball" | "esoccer" | "etennis" | "football" | "handball" | "ice_hockey" | "table_tennis" | "tennis" | "volleyball" | "%future added value";
export type SidebarSportDetails$variables = {
  key?: SportKey | null | undefined;
};
export type SidebarSportDetails$data = {
  readonly sport: {
    readonly " $fragmentSpreads": FragmentRefs<"SidebarCountryList">;
  } | null | undefined;
};
export type SidebarSportDetails = {
  response: SidebarSportDetails$data;
  variables: SidebarSportDetails$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "key"
  }
],
v1 = [
  {
    "kind": "Variable",
    "name": "key",
    "variableName": "key"
  }
],
v2 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
};
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "SidebarSportDetails",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "Sport",
        "kind": "LinkedField",
        "name": "sport",
        "plural": false,
        "selections": [
          {
            "args": null,
            "kind": "FragmentSpread",
            "name": "SidebarCountryList"
          }
        ],
        "storageKey": null
      }
    ],
    "type": "Query",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "SidebarSportDetails",
    "selections": [
      {
        "alias": null,
        "args": (v1/*:: as any*/),
        "concreteType": "Sport",
        "kind": "LinkedField",
        "name": "sport",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "concreteType": "Category",
            "kind": "LinkedField",
            "name": "categories",
            "plural": true,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "key",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "eventCount",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "countryCode",
                "storageKey": null
              },
              (v2/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "name",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          (v2/*:: as any*/)
        ],
        "storageKey": null
      }
    ]
  },
  "params": {
    "cacheID": "866ea95b37f8f2d962b8f06431034e30",
    "id": null,
    "metadata": {},
    "name": "SidebarSportDetails",
    "operationKind": "query",
    "text": "query SidebarSportDetails(\n  $key: SportKey\n) {\n  sport(key: $key) {\n    ...SidebarCountryList\n    id\n  }\n}\n\nfragment SidebarCountryItem on Category {\n  id\n  key\n  countryCode\n  name\n  ...SidebarTournaments\n}\n\nfragment SidebarCountryList on Sport {\n  categories {\n    key\n    eventCount\n    countryCode\n    ...SidebarCountryItem\n    id\n  }\n}\n\nfragment SidebarTournaments on Category {\n  id\n}\n"
  }
};
})();

(node as any).hash = "f0d5a849627a40f4a73caa7e7bb1cc19";

export default node;
