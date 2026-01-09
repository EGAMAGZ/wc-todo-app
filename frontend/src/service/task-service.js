/**
 * @typedef Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {boolean} completed
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 *  @typedef {Object} ApiResponse
 *  @template T
 *  @property {boolean} success
 *  @property {T} data
 *  @property {string | null} message
 */

/**
 *  @class
 *  @public
 */

export class TaskService {
  /**
   *  @type {URL}
   *  @property baseUrl
   */
  baseUrl = new URL(`${import.meta.env.VITE_API_URL}/tasks`);

  /**
   * @async
   * @returns {Promise<ApiResponse<Task[]>>}
   */
  async getAllTasks() {
    try {
      const response = await fetch(this.baseUrl);
      if (!response.ok) {
        throw new Error("Error while retrieving");
      }

      const tasks = await response.json();
      return {
        success: true,
        data: tasks,
        message: "Retrieved all tasks",
      };
    } catch (e) {
      return {
        success: false,
        data: [],
        message: e.message,
      };
    }
  }

  /**
   * @typedef {{ title: string; description?: string }} NewTask
   *
   * @param {NewTask} taskInfo
   * @returns {Promise<ApiResponse<Task>>} task
   * @async
   */
  async createTask(taskInfo) {
    try {
      const response = await fetch(this.baseUrl, {
        method: "POST",
        body: JSON.stringify(taskInfo),
      });
      if (!response.ok) {
        throw new Error("Error while creating");
      }

      const task = await response.json();

      return {
        success: true,
        data: task,
        message: "Task created successfully",
      };
    } catch (e) {
      return {
        success: false,
        data: null,
        message: e.message,
      };
    }
  }
}
