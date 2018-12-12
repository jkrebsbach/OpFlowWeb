define(['jquery', 'opflow/model/opflowxhr', 'opflow/model/opflowsocket'], function ($, opflowXhr, opflowSocket) {

    // Private members
    function surgery() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Surgery object.
         * @return Card
         */
        new: function () {
            return surgery();
        },

        attachToSocket: function (dashboardUpdateFunction) {
            var socket = opflowSocket.getSocketChannel(false);

            socket.client.surgeryChange = dashboardUpdateFunction;

            // Must register listeners before we can start the socket
            opflowSocket.startConnection();
        },

        /**
         * Passes an array of Surgery objects to the success callback.
         * @param function successCallback
         */
        find: function (successCallback) {

        },

        /**
         * Pass a list of surgery delay reasons to the success callback
         * @param successCallback
         */
        findSurgeryDelayReasons: function (successCallback) {
            opflowXhr.get(
                '/api/surgery/delayReasons',
                {
                },
                successCallback
            );
        },

        /**
         * Finish the surgery
         */
        updateHeaderCounts: function (surgeryId, sharpCount, needleCount, lapCount, specimenCount, successCallback) {
            opflowXhr.post(
                '/api/surgery/updateCounts?' + $.param(
                    {
                        surgeryId: surgeryId,
                        sharpCount: sharpCount,
                        needleCount: needleCount,
                        lapCount: lapCount,
                        specimenCount: specimenCount
                    }
                ),
                {},
                successCallback
            );
        },

        /**
         * Advance to next step
         */
        toggleDelay: function (surgeryId, startTime, endTime, delayReasonId, customReason, successCallback) {
            var socket = opflowSocket.getSocketChannel(true);

            socket.server.toggleSurgeryDelay(surgeryId, startTime, endTime, delayReasonId, customReason)
                .done(successCallback);
        },

        /**
         * Advance to next step
         */
        toggleTrayOpen: function (surgeryId, trayId, trayOpened, successCallback) {
            opflowXhr.post(
                '/api/surgery/updateTrayOpen?' + $.param(
                    {
                        surgeryId: surgeryId,
                        trayId: trayId,
                        trayOpened: trayOpened
                    }
                ),
                {
                },
                successCallback
            );
        },

        /**
         * Notify administrator help is needed
         */
        notifyAdministrator: function (surgeryId, successCallback) {
            opflowXhr.post(
                '/api/surgery/notifyAdministrator?' + $.param(
                    {
                        surgeryId: surgeryId
                    }
                ),
                {
                },
                successCallback
            );
        }
    };
});
