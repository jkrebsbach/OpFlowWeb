/**
 * /administration.html page.
 */
define([
    'jquery',
    'handlebars',
    'downloadjs',
    'lodash',
    'opflow/model/administration',
    'text!opflow/view/administration/app-content-header.html',
    'text!opflow/view/administration/import-history-template.html',
    'text!opflow/view/administration/import-message-template.html'
], function ($, hbr, downloadjs, lodash, administration, headerTemplate, importHistoryTemplate, importMessageTemplate) {

    var importTypes;
    var compiledHistoryTemplate = hbr.compile(importHistoryTemplate);
    var compiledMessageTemplate = hbr.compile(importMessageTemplate);

    /**
     * Initialize the page.
     * @return void
     */
    var init = function () {

        // Asynchronously load and compile the content-app-header template for this page.
        var compiledHeader = hbr.compile(headerTemplate);
        var context = { opflow: OpFlow };

        // Insert the compiled app-header-template into the DOM.
        $('#content-app-heading').html(compiledHeader(context));


        // Event handler for import type change
        $('.main-content-row').on('change', '.import-data-type', function (e) {
            updateImportType();
        });

        // Event handler for import type change
        $('.import-history-container').on('click', '.import-history-row', function (e) {
            var importLogId = $(e.target).closest('tr').data('id');
            updateImportMessages(importLogId);
        });

        // Event handler for File Import submit button
        $('#file-upload-form').submit(function(e) {
            e.preventDefault();
            uploadFile();
        });

        $('#sample-download-btn').on('click', downloadSample);

        // Populate the page with data
        refreshPage();
    };

    /**
     * Set up initial page properties
     */
    var refreshPage = function() {
        administration.getImportTypes(function(data) {
            importTypes = data;
            var $importTypeSelect = $('select.import-data-type');

            $.each(importTypes,
                function(index, importType) {
                    $importTypeSelect.append($('<option></option>').val(importType.ImportID)
                        .html(importType.ImportName));
                });

            updateImportType();
        });
    };

    var downloadSample = function (e) {
        e.preventDefault();
        var $importTypeSelect = $('select.import-data-type');

        administration.getDownloadSample($importTypeSelect.val(), function (data) {
            var proposedName = $importTypeSelect.find('option:selected').text().trim();

            var filename = proposedName + ' Sample.csv';
            var contentType = 'data: application/csv';
            download(data, filename, contentType);
        });
    };

    /*
     * Import file contents to database, show validation results
     */
    var uploadFile = function() {
        var fileSource = $('#import-file-source')[0];

        if (fileSource.files.length == 0) {
            alert('Please select a file to import');
            return;
        }

        var importId = parseInt($('.import-data-type').val());
        var file = fileSource.files[0];

        var formData = new FormData();
        formData.append('filename', file, file.name);

        $('#please-wait-modal').modal('show');

        administration.putFile(importId,
            formData,
            function(data) {
                $('#please-wait-modal').modal('hide');
                $('.import-message-container').html('');

                // refresh import logs
                updateImportType();
            });
    };

    /*
     * Load details for selected import type
     */
    var updateImportType = function() {
        var $importTypeSelect = $('select.import-data-type');
        var importId = parseInt($importTypeSelect.val());

        var importType = _.find(importTypes, { ImportID: importId });

        $('.import-type-comments').text(importType.Comments);

        administration.getImportDetails(importId,
            function(data) {
                var fileLayoutTemplate = hbr.compile($('#file-layout-template').html());

                var fileLayoutContext = {
                    Items: data.ImportDefinitions
                };

                $('.file-layout-container').html(fileLayoutTemplate(fileLayoutContext));

                var importHistoryContext = {
                    Items: data.ImportLogs
                };

                $('.import-history-container').html(compiledHistoryTemplate(importHistoryContext));
                $('.import-message-container').html('');

                if (data.ImportLogs.length > 0) 
                    updateImportMessages(data.ImportLogs[0].ImportLogID);
            });
    };

    /*
     * Load details for selected import type
     */
    var updateImportMessages = function (importLogId) {
        administration.getImportMessages(importLogId,
            function (data) {
                var $container = $('.import-history-container');

                $container.find('.import-history-row')
                    .css('font-weight', '')
                    .css('background-color', 'white');
                
                $container.find('.import-history-row[data-id=' + importLogId + ']')
                    .css('font-weight', 'Bold')
                    .css('background-color', '#5D9CEC');

                $('.import-message-container').html(compiledMessageTemplate(data));
            });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});