sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter"
], function (Controller, JSONModel, MessageToast, Filter, FilterOperator, Sorter) {
    "use strict";

    return Controller.extend("empms.controller.mainView", {

        onInit: function () {
            var oModel = this.getOwnerComponent().getModel();
            oModel.setDefaultBindingMode("TwoWay");
        },

        // Navigate to Detail page
        onEmployeePress: function (oEvent) {
            var oItem     = oEvent.getSource();
            var sPath     = oItem.getBindingContext().getPath();
            var oModel    = this.getOwnerComponent().getModel();
            var oEmployee = oModel.getProperty(sPath);

            this.getOwnerComponent().getRouter().navTo("detail", {
                id: oEmployee.id
            });
        },

        // Open Add Employee Dialog
        onAddEmployee: function () {
            if (!this._oDialog) {
                this._oDialog = sap.ui.xmlfragment(
                    "empms.fragment.AddEmployee",
                    this
                );
                this.getView().addDependent(this._oDialog);
            }
            this._oDialog.open();
        },

        // Save new employee
        onSaveEmployee: function () {
            var sName       = sap.ui.getCore().byId("idNewName").getValue();
            var sDepartment = sap.ui.getCore().byId("idNewDepartment").getValue();
            var sRole       = sap.ui.getCore().byId("idNewRole").getValue();
            var sSalary     = sap.ui.getCore().byId("idNewSalary").getValue();
            var sStatus     = sap.ui.getCore().byId("idNewStatus").getValue();

            var oModel     = this.getOwnerComponent().getModel();
            var aEmployees = oModel.getProperty("/employees");

            // Generate new id
            var iMaxId = 0;
            for (var i = 0; i < aEmployees.length; i++) {
                var iCurrentId = parseInt(aEmployees[i].id.substring(1));
                if (iCurrentId > iMaxId) {
                    iMaxId = iCurrentId;
                }
            }
            var sNewId = "E0" + (iMaxId + 1 < 10 ? "0" : "") + (iMaxId + 1);

            var oNewEmployee = {
                id:         sNewId,
                name:       sName,
                department: sDepartment,
                role:       sRole,
                salary:     parseInt(sSalary),
                status:     sStatus,
                initials:   sName.split(" ").map(function(w){ return w[0]; }).join("")
            };

            aEmployees.push(oNewEmployee);
            oModel.setProperty("/employees", aEmployees);

            MessageToast.show("Employee " + sNewId + " added successfully!");

            sap.ui.getCore().byId("idNewName").setValue("");
            sap.ui.getCore().byId("idNewDepartment").setValue("");
            sap.ui.getCore().byId("idNewRole").setValue("");
            sap.ui.getCore().byId("idNewSalary").setValue("");
            sap.ui.getCore().byId("idNewStatus").setValue("");

            this._oDialog.close();
        },

        // Cancel dialog
        onCancelEmployee: function () {
            this._oDialog.close();
        },

        // Search by name
        onSearch: function (oEvent) {
            var sQuery   = oEvent.getParameter("newValue");
            var oTable   = this.byId("employeeTable");
            var oBinding = oTable.getBinding("items");

            if (sQuery) {
                var oFilter = new Filter("name", FilterOperator.Contains, sQuery);
                oBinding.filter([oFilter]);
            } else {
                oBinding.filter([]);
            }
        },

        // Filter by department
        onFilter: function (oEvent) {
            var sKey     = oEvent.getSource().getSelectedKey();
            var oTable   = this.byId("employeeTable");
            var oBinding = oTable.getBinding("items");

            if (sKey === "ALL") {
                oBinding.filter([]);
            } else {
                var oFilter = new Filter("department", FilterOperator.EQ, sKey);
                oBinding.filter([oFilter]);
            }
        },

        // Sort table
        onSort: function (oEvent) {
            var sKey     = oEvent.getSource().getSelectedKey();
            var oTable   = this.byId("employeeTable");
            var oBinding = oTable.getBinding("items");

            switch (sKey) {
                case "nameAsc":
                    oBinding.sort(new Sorter("name", false));
                    break;
                case "nameDesc":
                    oBinding.sort(new Sorter("name", true));
                    break;
                case "salaryAsc":
                    oBinding.sort(new Sorter("salary", false));
                    break;
                case "salaryDesc":
                    oBinding.sort(new Sorter("salary", true));
                    break;
                default:
                    oBinding.sort([]);
                    break;
            }
        }

    });
});