sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox"
], (Controller, MessageBox) => {
    "use strict";

    return Controller.extend("ns.smartleaverequestform.controller.Page1", {
        onInit() {
        },


        onAnalyze: async function () {
            const view = this.getView();
            const model = view.getModel();         // OData V4 default model
            const form = view.getModel("form").getData();

            let employeeName = this.getView().byId("employeeID").getValue();

            // Basic validation
            if (!form.StartDate || !form.EndDate || !form.Reason) {
                MessageBox.warning("Please fill Start Date, End Date and Reason.");
                return;
            }

            if (!employeeName) {
                MessageBox.warning("Please fill Employee");
                return;
            }

            sap.ui.core.BusyIndicator.show(0);

            try {


                let href = window.location.href.split('sap')[0];
                let url = href + "sap/odata/v4/catalog/AnalyzeLeaveRequest";

                let payload = {
                    "Employee": employeeName,
                    "StartDate": form.StartDate,
                    "EndDate": form.EndDate,
                    "Reason": form.Reason

                };

                const response = await fetch(url, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    throw new Error("Network response was not ok");
                }

                const oData = await response.json();
                sap.ui.core.BusyIndicator.hide();
                const { risk, suggestion } = oData

                console.log(risk, suggestion);

                

                this.getView().getModel("insights").setData({
                    "suggestion": suggestion,
                    "risk": risk
                });




            } catch (err) {

                sap.ui.core.BusyIndicator.hide();
                MessageBox.information("Please try again.")
                console.error("Error: " + err.message);

                throw err; 
            }


        },

        onSubmit: async function () {
            sap.ui.core.BusyIndicator.show();

            const view = this.getView();
            const model = view.getModel();
            const form = view.getModel("form").getData();


            let employeeId = this.getView().byId("employeeID").getSelectedKey();
            let employeeName = this.getView().byId("employeeID").getValue();
            try {

                let href = window.location.href.split('sap')[0];
                let url = href + "sap/odata/v4/catalog/SubmitLeaveRequest";


                let payload = {
                        "employeeName": employeeName,
                        "fromDate": form.StartDate,
                        "toDate": form.EndDate,
                        "reason": form.Reason,
                        "employeeId": employeeId
                    
                }


               
                const response = await fetch(url, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                });

                if (!response.ok) {
                    throw new Error("Network response was not ok");
                }

                const oData = await response.json();
                sap.ui.core.BusyIndicator.hide();

                MessageBox.show("Request Submited successfully");
                // const { risk, suggestion } = oData


            } catch (e) {

                MessageBox.error("Submit failed: " + (e.message || e));
            }
        }

    });
});