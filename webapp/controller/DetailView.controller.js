sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, History, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("empms.controller.DetailView", {

        onInit: function () {
            var oModel = this.getOwnerComponent().getModel();
            oModel.setDefaultBindingMode("TwoWay");

            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("detail").attachMatched(this._onRouteMatched, this);
        },

        _onRouteMatched: function (oEvent) {
            var sId    = oEvent.getParameter("arguments").id;
            var oModel = this.getOwnerComponent().getModel();

            if (oModel.getData() && oModel.getData().employees) {
                this._bindEmployee(sId);
            } else {
                oModel.attachEventOnce("requestCompleted", function () {
                    this._bindEmployee(sId);
                }.bind(this));
            }
        },

        _bindEmployee: function (sId) {
            var oModel     = this.getOwnerComponent().getModel();
            var aEmployees = oModel.getProperty("/employees");
            var iIndex     = -1;

            for (var i = 0; i < aEmployees.length; i++) {
                if (aEmployees[i].id === sId) {
                    iIndex = i;
                    break;
                }
            }

            if (iIndex !== -1) {
                this.getView().bindElement("/employees/" + iIndex);
            }
        },

        onEdit: function () {
            var oModel    = this.getOwnerComponent().getModel();
            var sPath     = this.getView().getElementBinding().getPath();
            var oEmployee = oModel.getProperty(sPath);

            this._oBackupData = Object.assign({}, oEmployee);
            oModel.setProperty("/editMode", true);
        },

        onSave: function () {
            var oModel = this.getOwnerComponent().getModel();
            oModel.setProperty("/editMode", false);
            MessageToast.show("Saved successfully!");
        },

        onCancel: function () {
            var oModel = this.getOwnerComponent().getModel();
            var sPath  = this.getView().getElementBinding().getPath();

            oModel.setProperty(sPath, this._oBackupData);
            oModel.setProperty("/editMode", false);
        },

        onDelete: function () {
            var oModel    = this.getOwnerComponent().getModel();
            var sPath     = this.getView().getElementBinding().getPath();
            var oEmployee = oModel.getProperty(sPath);

            MessageBox.confirm(
                "Are you sure you want to delete " + oEmployee.name + "?",
                {
                    title: "Delete Employee",
                    actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
                    onClose: function (oAction) {
                        if (oAction === MessageBox.Action.OK) {
                            var aEmployees = oModel.getProperty("/employees");
                            var iIndex     = parseInt(sPath.split("/")[2]);

                            aEmployees.splice(iIndex, 1);
                            oModel.setProperty("/employees", aEmployees);

                            MessageToast.show(oEmployee.name + " deleted!");
                            this.getOwnerComponent().getRouter().navTo("RoutemainView", {}, true);
                        }
                    }.bind(this)
                }
            );
        },

        onBack: function () {
            var oHistory       = History.getInstance();
            var sPreviousHash  = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                this.getOwnerComponent().getRouter().navTo("RoutemainView");
            }
        }

    });
});