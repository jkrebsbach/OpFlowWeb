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

        /**
         * Returns all active communications for a particular user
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
        findDailyMessageGroups: function (userId, surgeryDate, successCallback) {
            opflowXhr.get(
                '/api/message/groups',
                {
                    userId: userId,
                    surgeryDate: surgeryDate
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

        sendCommunication(value, message, successCallback) {
            var socket = opflowSocket.getSocketChannel(true);

            socket.server.send(value, message)
                .done(successCallback);
        },

        attachToSocket(messageReceiveFunction) {
            var socket = opflowSocket.getSocketChannel(false);

            socket.client.broadcastMessage = messageReceiveFunction;
        },

        /**
         * Send a message to the surgery communication group.
         * @param cardObject
         * @param function successCallback
         */
        sendSurgeryMessage: function(surgeryId, message, successCallback) {
            opflowXhr.put(
                '/api/message?' + $.param(
                    {
                        surgeryId: surgeryId
                    }
                ),
                {
                    message: message
                },
                successCallback
            );
        },

        /**
         * Send a personal message to one individual.
         * @param cardObject
         * @param function successCallback
         */
        sendPrivateMessage: function (recipientId, message, successCallback) {
            opflowXhr.put(
                '/api/message?' + $.param(
                    {
                        communicationUserId: recipientId
                    }
                ),
                {
                    message: message
                },
                successCallback
            );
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