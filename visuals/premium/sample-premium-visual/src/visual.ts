"use strict";

import powerbi from "powerbi-visuals-api";

import DataView = powerbi.DataView;
import IVisual = powerbi.extensibility.IVisual;
import VisualConstructorOptions = powerbi.extensibility.visual.VisualConstructorOptions;
import VisualUpdateOptions = powerbi.extensibility.visual.VisualUpdateOptions;

export class Visual implements IVisual {
  private readonly root: HTMLDivElement;
  private readonly title: HTMLDivElement;
  private readonly value: HTMLDivElement;
  private readonly detail: HTMLDivElement;
  private readonly license: HTMLDivElement;

  constructor(options?: VisualConstructorOptions) {
    if (!options) {
      throw new Error("Visual constructor options are required.");
    }

    this.root = document.createElement("div");
    this.root.className = "sampleVisual sampleVisualPremium";

    this.title = document.createElement("div");
    this.title.className = "sampleVisualTitle";
    this.title.textContent = "Sample Premium Visual";

    this.value = document.createElement("div");
    this.value.className = "sampleVisualValue";

    this.detail = document.createElement("div");
    this.detail.className = "sampleVisualDetail";

    this.license = document.createElement("div");
    this.license.className = "sampleVisualLicense";
    this.license.textContent = "Premium hooks ready";

    this.root.appendChild(this.title);
    this.root.appendChild(this.value);
    this.root.appendChild(this.detail);
    this.root.appendChild(this.license);
    options.element.appendChild(this.root);
  }

  public update(options: VisualUpdateOptions): void {
    const dataView = options.dataViews && options.dataViews[0];
    const firstValue = this.getFirstValue(dataView);
    const firstCategory = this.getFirstCategory(dataView);

    this.value.textContent = firstValue === null ? "No data" : String(firstValue);
    this.detail.textContent = firstCategory === null ? "Add a category or measure" : String(firstCategory);
    this.root.style.width = `${Math.max(0, options.viewport.width)}px`;
    this.root.style.height = `${Math.max(0, options.viewport.height)}px`;
  }

  public getFormattingModel(): powerbi.visuals.FormattingModel {
    return {
      cards: [
        {
          uid: "licensingCard",
          displayName: "Licensing",
          groups: [
            {
              uid: "licensingGroup",
              displayName: "Licensing",
              slices: [
                {
                  uid: "licenseState",
                  displayName: "License state",
                  control: {
                    type: powerbi.visuals.FormattingComponent.ReadOnlyText,
                    properties: {
                      descriptor: {
                        objectName: "licensing",
                        propertyName: "licenseState"
                      },
                      value: "External validation required for premium features"
                    }
                  }
                }
              ]
            }
          ],
          revertToDefaultDescriptors: [
            {
              objectName: "licensing",
              propertyName: "licenseState"
            }
          ]
        }
      ]
    };
  }

  private getFirstValue(dataView: DataView | undefined): string | number | boolean | Date | null {
    const value = dataView?.categorical?.values?.[0]?.values?.[0];
    return value === undefined || value === null ? null : value;
  }

  private getFirstCategory(dataView: DataView | undefined): string | number | boolean | Date | null {
    const value = dataView?.categorical?.categories?.[0]?.values?.[0];
    return value === undefined || value === null ? null : value;
  }
}
