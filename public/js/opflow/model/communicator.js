define(['jquery', 'opflow/model/opflowxhr', 'opflow/model/opflowsocket'], function($, opflowXhr, opflowSocket) {

    // Private members
    function communicator() {
        return {
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Communicator object.
         * @return Communicator
         */
        new: function() {
            return communicator();
        },

        /**
         * Passes an array of message objects to the success callback.
         * @param surgeryId surgery to filter messages against successCallback
         * @param function successCallback
         */
        findSurgeryMessages: function(surgeryId, successCallback) {
            opflowXhr.get(
                '/api/message/list',
                {
                    surgeryId: surgeryId
                },
                successCallback
            );
        },

        /**
         * Passes an array of Card objects to the success callback.
         * @param recipientId userId as target of communication history
         * @param function successCallback
         */
        findPersonalMessages: function (userId, recipientId, successCallback) {
            opflowXhr.get(
                '/api/message/list',
                {
                    userId: userId,
                    recipientId: recipientId
                },
                successCallback
            );
        },


        findTrayProposalMessages: function (trayProposalId, successCallback) {
            opflowXhr.get(
                '/api/trayproposal/communicationHistory',
                {
                    trayProposalId: trayProposalId
                },
                successCallback
            );
        },

        /**
         * Returns all active communications for authenticated user
         * @param function successCallback
         */
        findMessageGroups: function (startDate, endDate, successCallback) {
            opflowXhr.get(
                '/api/message/groups',
                {
                    startDate: startDate,
                    endDate: endDate
                },
                successCallback
            );
        },

        /**
         * Returns all active communications for a particular user
         * @param function successCallback
         */
        findUserMessageGroups: function (userId, startDate, endDate, successCallback) {
            opflowXhr.get(
                '/api/message/groups',
                {
                    userId: userId,
                    startDate: startDate,
                    endDate: endDate
                },
                successCallback
            );
        },

        /**
         * Passes the Card object having the specified id to the success callback.
         * @param id
         * @param function successCallback
         */
        get: function(id, successCallback) {

        },

        attachToSocket: function(messageReceiveFunction, surgeryChangeFunction) {
            var socket = opflowSocket.getSocketChannel(false);

            socket.client.broadcastMessage = messageReceiveFunction;

            if (surgeryChangeFunction != null)
                socket.client.surgeryChange = surgeryChangeFunction;

            // Must register listeners before we can start the socket
            opflowSocket.startConnection();
        },

        /**
         * Send a message to the surgery communication group.
         * @param surgeryId
         * @param message
         * @param function successCallback
         */
        sendSurgeryMessage: function(surgeryId, message, successCallback) {
            var socket = opflowSocket.getSocketChannel(true);

            socket.server.sendSurgeryMessage(surgeryId, message)
                .done(successCallback);
        },

        /**
         * Send a personal message to one individual.
         * @param recipientId
         * @param message
         * @param function successCallback
         */
        sendPrivateMessage: function (recipientId, message, successCallback) {
            var socket = opflowSocket.getSocketChannel(true);

            socket.server.sendPrivateMessage(recipientId, message)
                .done(successCallback);
        },

        /**
         * Advance surgery to the next step
         * @param surgeryId
         * @param stepTime
         * @param startSurgery
         * @param function successCallback
         */
        advanceSurgery: function (surgeryId, stepTime, startSurgery, successCallback) {
            var socket = opflowSocket.getSocketChannel(true);

            socket.server.advanceSurgery(surgeryId, stepTime, startSurgery)
                .done(successCallback);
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
         * Deletes the card having the specified id and calls the success callback.
         * @param id
         * @param function successCallback
         */
        deletePrivateConversation: function(communicationUserId, successCallback) {
            opflowXhr.delete(
                '/api/message/privateConversation?' + $.param(
                    {
                        communicationUserId: communicationUserId
                    }
                ),
                {
                },
                successCallback
            );
        }
    };
});